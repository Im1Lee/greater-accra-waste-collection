
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';

import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  UpdateCommand,
  TransactWriteCommand,
} from '@aws-sdk/lib-dynamodb';

const db = DynamoDBDocumentClient.from(
  new DynamoDBClient({})
);

function table(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

const REQUESTS = table('COLLECTION_REQUEST_TABLE');
const STATES = table('COLLECTION_REQUEST_STATE_TABLE');
const OFFERS = table('COLLECTOR_OFFER_TABLE');
const DETAILS = table('ACCEPTED_COLLECTION_DETAILS_TABLE');

async function getRecord(
  tableName: string,
  id: string
): Promise<Record<string, any> | undefined> {
  const result = await db.send(
    new GetCommand({
      TableName: tableName,
      Key: { id },
      ConsistentRead: true,
    })
  );

  return result.Item;
}

function isTransactionFailure(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    error.name === 'TransactionCanceledException'
  );
}

async function ensureDetails(
  request: Record<string, any>,
  collectorOwner: string
): Promise<void> {
  const owners = [
    request.owner,
    collectorOwner,
  ];

  const existing = await getRecord(DETAILS, request.id);

  if (existing) {
    if (
      !existing.authorizedOwners?.includes(request.owner) ||
      !existing.authorizedOwners?.includes(collectorOwner)
    ) {
      throw new Error(
        'Pickup details are assigned to another collector.'
      );
    }

    return;
  }

  const now = new Date().toISOString();

  try {
    await db.send(
      new PutCommand({
        TableName: DETAILS,
        Item: {
          id: request.id,
          requestId: request.id,
          pickupAddress: request.pickupAddress,
          contactPhone: request.contactPhone,
          authorizedOwners: owners,
          createdAt: now,
          updatedAt: now,
          __typename: 'AcceptedCollectionDetails',
        },
        ConditionExpression: 'attribute_not_exists(id)',
      })
    );
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'name' in error &&
      error.name === 'ConditionalCheckFailedException'
    ) {
      await ensureDetails(request, collectorOwner);
      return;
    }

    throw error;
  }
}

async function ensureOfferAccepted(
  offerId: string
): Promise<void> {
  const offer = await getRecord(OFFERS, offerId);

  if (!offer) {
    throw new Error('Offer not found.');
  }

  if (offer.status === 'ACCEPTED') {
    return;
  }

  if (offer.status !== 'PENDING') {
    throw new Error('This offer is no longer available.');
  }

  await db.send(
    new UpdateCommand({
      TableName: OFFERS,
      Key: { id: offerId },
      UpdateExpression: 'SET #status = :accepted, updatedAt = :now',
      ConditionExpression: '#status = :pending',
      ExpressionAttributeNames: {
        '#status': 'status',
      },
      ExpressionAttributeValues: {
        ':accepted': 'ACCEPTED',
        ':pending': 'PENDING',
        ':now': new Date().toISOString(),
      },
    })
  );
}

export const handler = async (event: {
  arguments: { offerId: string };
  identity?: {
    sub?: string;
    username?: string;
  } | null;
}) => {
  const identity = event.identity;

  if (!identity?.sub || !identity.username) {
    throw new Error('You must be signed in.');
  }

  const collectorOwner =
    `${identity.sub}::${identity.username}`;

  const offerId = event.arguments.offerId;

  const offer = await getRecord(OFFERS, offerId);

  if (!offer) {
    throw new Error('Offer not found.');
  }

  if (offer.collectorOwner !== collectorOwner) {
    throw new Error('You are not authorized to accept this offer.');
  }

  if (
    offer.status !== 'PENDING' &&
    offer.status !== 'ACCEPTED'
  ) {
    throw new Error('This offer is no longer available.');
  }

  const request = await getRecord(REQUESTS, offer.requestId);

  if (!request || !request.owner) {
    throw new Error('Household request could not be verified.');
  }

  const state = await getRecord(STATES, offer.requestId);

  if (!state) {
    throw new Error('Request state not found.');
  }

  if (
    state.status === 'ACCEPTED' &&
    state.assignedCollectorOwner === collectorOwner
  ) {
    await ensureDetails(request, collectorOwner);
    await ensureOfferAccepted(offerId);

    return 'Offer accepted successfully.';
  }

  if (state.status === 'ACCEPTED') {
    throw new Error('Another collector has already accepted this request.');
  }

  if (state.status !== 'MATCHED') {
    throw new Error('This request is no longer available.');
  }

  const now = new Date().toISOString();

  try {
    await db.send(
      new TransactWriteCommand({
        TransactItems: [
          {
            Update: {
              TableName: STATES,
              Key: { id: offer.requestId },
              UpdateExpression:
                'SET #status = :accepted, assignedCollectorId = :collectorId, assignedCollectorOwner = :collectorOwner, updatedAt = :now',
              ConditionExpression: '#status = :matched',
              ExpressionAttributeNames: {
                '#status': 'status',
              },
              ExpressionAttributeValues: {
                ':accepted': 'ACCEPTED',
                ':matched': 'MATCHED',
                ':collectorId': identity.sub,
                ':collectorOwner': collectorOwner,
                ':now': now,
              },
            },
          },
          {
            Update: {
              TableName: OFFERS,
              Key: { id: offerId },
              UpdateExpression:
                'SET #status = :accepted, updatedAt = :now',
              ConditionExpression: '#status = :pending',
              ExpressionAttributeNames: {
                '#status': 'status',
              },
              ExpressionAttributeValues: {
                ':accepted': 'ACCEPTED',
                ':pending': 'PENDING',
                ':now': now,
              },
            },
          },
          {
            Put: {
              TableName: DETAILS,
              Item: {
                id: request.id,
                requestId: request.id,
                pickupAddress: request.pickupAddress,
                contactPhone: request.contactPhone,
                authorizedOwners: [
                  request.owner,
                  collectorOwner,
                ],
                createdAt: now,
                updatedAt: now,
                __typename: 'AcceptedCollectionDetails',
              },
              ConditionExpression: 'attribute_not_exists(id)',
            },
          },
        ],
      })
    );

    return 'Offer accepted successfully.';
  } catch (error) {
    if (!isTransactionFailure(error)) {
      throw error;
    }

    const latestState = await getRecord(STATES, offer.requestId);

    if (
      latestState?.status === 'ACCEPTED' &&
      latestState.assignedCollectorOwner === collectorOwner
    ) {
      await ensureDetails(request, collectorOwner);
      await ensureOfferAccepted(offerId);

      return 'Offer accepted successfully.';
    }

    if (latestState?.status === 'ACCEPTED') {
      throw new Error(
        'Another collector has already accepted this request.'
      );
    }

    throw new Error(
      'The offer could not be accepted. Please refresh and try again.'
    );
  }
};
