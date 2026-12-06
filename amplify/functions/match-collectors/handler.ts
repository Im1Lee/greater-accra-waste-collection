
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';

import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  ScanCommand,
  UpdateCommand,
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
const COLLECTORS = table('COLLECTOR_PROFILE_TABLE');
const STATES = table('COLLECTION_REQUEST_STATE_TABLE');
const OFFERS = table('COLLECTOR_OFFER_TABLE');

function isConditionalFailure(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    error.name === 'ConditionalCheckFailedException'
  );
}

function matchesList(
  value: string | undefined,
  target: string
): boolean {
  if (!value) return false;

  return value
    .split(',')
    .map(item => item.trim().toLowerCase())
    .includes(target.trim().toLowerCase());
}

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

export const handler = async (event: {
  arguments: { requestId: string };
  identity?: {
    sub?: string;
    username?: string;
  } | null;
}) => {
  const identity = event.identity;

  if (!identity?.sub || !identity.username) {
    throw new Error('You must be signed in.');
  }

  const householdOwner =
    `${identity.sub}::${identity.username}`;

  const requestId = event.arguments.requestId;

  const request = await getRecord(REQUESTS, requestId);

  if (!request) {
    throw new Error('Collection request not found.');
  }

  if (request.owner !== householdOwner) {
    throw new Error('You cannot match another household’s request.');
  }

  let state = await getRecord(STATES, requestId);

  if (!state) {
    const now = new Date().toISOString();

    try {
      await db.send(
        new PutCommand({
          TableName: STATES,
          Item: {
            id: requestId,
            requestId,
            status: 'PENDING',
            createdAt: now,
            updatedAt: now,
            __typename: 'CollectionRequestState',
          },
          ConditionExpression: 'attribute_not_exists(id)',
        })
      );
    } catch (error) {
      if (!isConditionalFailure(error)) throw error;
    }

    state = await getRecord(STATES, requestId);
  }

  if (!state) {
    throw new Error('Could not initialize request matching.');
  }

  if (
    state.status !== 'PENDING' &&
    state.status !== 'MATCHED'
  ) {
    throw new Error('This request has already been accepted or closed.');
  }

  const collectors: Record<string, any>[] = [];

  let lastKey: Record<string, any> | undefined;

  do {
    const page = await db.send(
      new ScanCommand({
        TableName: COLLECTORS,
        ExclusiveStartKey: lastKey,
        ConsistentRead: true,
      })
    );

    collectors.push(...(page.Items ?? []));
    lastKey = page.LastEvaluatedKey;
  } while (lastKey);

  const suitableCollectors = collectors.filter(collector =>
    !!collector.owner &&
    collector.isAvailable === true &&
    collector.verificationStatus === 'VERIFIED' &&
    matchesList(collector.serviceAreas, request.suburb) &&
    matchesList(collector.wasteTypes, request.wasteType) &&
    (
      request.quantityKg == null ||
      (
        collector.capacityKg != null &&
        collector.capacityKg >= request.quantityKg
      )
    )
  );

  let offersCreated = 0;
  let availableOffers = 0;

  for (const collector of suitableCollectors) {
    const offerId = `${requestId}-${collector.owner}`;

    const existingOffer = await getRecord(OFFERS, offerId);

    if (existingOffer) {
      if (
        existingOffer.status === 'PENDING' ||
        existingOffer.status === 'ACCEPTED'
      ) {
        availableOffers++;
      }

      continue;
    }

    const now = new Date().toISOString();

    try {
      await db.send(
        new PutCommand({
          TableName: OFFERS,
          Item: {
            id: offerId,
            requestId,
            collectorOwner: collector.owner,
            suburb: request.suburb,
            wasteType: request.wasteType,
            estimatedQuantityKg: request.quantityKg ?? null,
            proposedDate: request.preferredDate ?? null,
            status: 'PENDING',
            createdAt: now,
            updatedAt: now,
            __typename: 'CollectorOffer',
          },
          ConditionExpression: 'attribute_not_exists(id)',
        })
      );

      offersCreated++;
      availableOffers++;
    } catch (error) {
      if (!isConditionalFailure(error)) throw error;

      const existing = await getRecord(OFFERS, offerId);

      if (
        existing?.status === 'PENDING' ||
        existing?.status === 'ACCEPTED'
      ) {
        availableOffers++;
      }
    }
  }

  if (availableOffers > 0 && state.status === 'PENDING') {
    try {
      await db.send(
        new UpdateCommand({
          TableName: STATES,
          Key: { id: requestId },
          UpdateExpression: 'SET #status = :matched, updatedAt = :now',
          ConditionExpression: '#status = :pending',
          ExpressionAttributeNames: {
            '#status': 'status',
          },
          ExpressionAttributeValues: {
            ':matched': 'MATCHED',
            ':pending': 'PENDING',
            ':now': new Date().toISOString(),
          },
        })
      );
    } catch (error) {
      if (!isConditionalFailure(error)) throw error;

      const latestState = await getRecord(STATES, requestId);

      if (
        latestState?.status !== 'MATCHED' &&
        latestState?.status !== 'ACCEPTED'
      ) {
        throw new Error('Could not update the matching status.');
      }
    }
  }

  if (offersCreated > 0) {
    return `${offersCreated} collector offer(s) created successfully.`;
  }

  if (availableOffers > 0) {
    return 'Matching already exists. No new offers were needed.';
  }

  return 'No suitable verified collectors were found.';
};
