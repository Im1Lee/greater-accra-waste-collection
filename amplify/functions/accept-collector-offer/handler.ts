
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';

import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  ScanCommand,
  UpdateCommand,
  TransactWriteCommand,
} from '@aws-sdk/lib-dynamodb';

import type { NativeAttributeValue } from '@aws-sdk/util-dynamodb';

const db = DynamoDBDocumentClient.from(
  new DynamoDBClient({})
);

type DynamoRecord = Record<string, NativeAttributeValue>;

interface UserProfile {
  id: string;
  owner?: string;
  role?: string;
}

interface CollectorProfile {
  id: string;
  owner?: string;
  collectorName?: string | null;
  businessName?: string | null;
  phoneNumber?: string | null;
  isAvailable?: boolean;
  verificationStatus?: string;
}

interface CollectionRequest {
  id: string;
  owner?: string;
  status?: string;
  pickupAddress?: string;
  contactPhone?: string;
  acceptedCollectorName?: string;
  acceptedBusinessName?: string;
}

interface MatchingState {
  id: string;
  status?: string;
  assignedCollectorOwner?: string;
}

interface CollectorOffer {
  id: string;
  requestId: string;
  requestOwner: string;
  collectorOwner: string;
  collectorName?: string | null;
  businessName?: string | null;
  status?: string;
}

interface AcceptedCollectionDetails {
  id: string;
  authorizedOwners?: string[];
}

function table(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

const USERS = table('USER_PROFILE_TABLE');
const COLLECTORS = table('COLLECTOR_PROFILE_TABLE');
const REQUESTS = table('COLLECTION_REQUEST_TABLE');
const STATES = table('COLLECTION_REQUEST_STATE_TABLE');
const OFFERS = table('COLLECTOR_OFFER_TABLE');
const DETAILS = table('ACCEPTED_COLLECTION_DETAILS_TABLE');

function isConditionalFailure(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    error.name === 'ConditionalCheckFailedException'
  );
}

function isTransactionFailure(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    error.name === 'TransactionCanceledException'
  );
}

async function getRecord<T>(
  tableName: string,
  id: string
): Promise<T | undefined> {
  const result = await db.send(
    new GetCommand({
      TableName: tableName,
      Key: { id },
      ConsistentRead: true,
    })
  );

  return result.Item as T | undefined;
}

async function getUserProfile(
  owner: string
): Promise<UserProfile | undefined> {
  let lastKey: DynamoRecord | undefined;

  do {
    const page = await db.send(
      new ScanCommand({
        TableName: USERS,
        FilterExpression: '#owner = :owner',
        ExpressionAttributeNames: {
          '#owner': 'owner',
        },
        ExpressionAttributeValues: {
          ':owner': owner,
        },
        ConsistentRead: true,
        ExclusiveStartKey: lastKey,
      })
    );

    const profiles = (page.Items ?? []) as UserProfile[];

    if (profiles[0]) return profiles[0];

    lastKey = page.LastEvaluatedKey;
  } while (lastKey);

  return undefined;
}

async function getCollectorProfile(
  owner: string
): Promise<CollectorProfile | undefined> {
  let lastKey: DynamoRecord | undefined;

  do {
    const page = await db.send(
      new ScanCommand({
        TableName: COLLECTORS,
        FilterExpression: '#owner = :owner',
        ExpressionAttributeNames: {
          '#owner': 'owner',
        },
        ExpressionAttributeValues: {
          ':owner': owner,
        },
        ConsistentRead: true,
        ExclusiveStartKey: lastKey,
      })
    );

    const profiles = (page.Items ?? []) as CollectorProfile[];

    if (profiles[0]) return profiles[0];

    lastKey = page.LastEvaluatedKey;
  } while (lastKey);

  return undefined;
}

async function updateHouseholdRequest(
  requestId: string,
  collectorName: string,
  businessName: string
): Promise<void> {
  try {
    await db.send(
      new UpdateCommand({
        TableName: REQUESTS,
        Key: { id: requestId },
        UpdateExpression:
          'SET #status = :accepted, acceptedCollectorName = :collectorName, acceptedBusinessName = :businessName, updatedAt = :now',
        ConditionExpression:
          '#status = :matched OR #status = :accepted',
        ExpressionAttributeNames: {
          '#status': 'status',
        },
        ExpressionAttributeValues: {
          ':matched': 'MATCHED',
          ':accepted': 'ACCEPTED',
          ':collectorName': collectorName,
          ':businessName': businessName,
          ':now': new Date().toISOString(),
        },
      })
    );
  } catch (error) {
    if (!isConditionalFailure(error)) throw error;

    const latest = await getRecord<CollectionRequest>(
      REQUESTS,
      requestId
    );

    if (
      latest?.status !== 'ACCEPTED' ||
      latest.acceptedCollectorName !== collectorName ||
      latest.acceptedBusinessName !== businessName
    ) {
      throw new Error(
        'Could not update the household request after acceptance.',
        { cause: error }
      );
    }
  }
}

async function ensureDetails(
  request: CollectionRequest,
  collectorOwner: string,
  collectorPhone: string | null
): Promise<void> {
  const requestOwner = request.owner;

  if (!requestOwner) {
    throw new Error('Household ownership could not be verified.');
  }

  const owners = [requestOwner, collectorOwner];

  const existing = await getRecord<AcceptedCollectionDetails>(
    DETAILS,
    request.id
  );

  if (existing) {
    if (
      !existing.authorizedOwners?.includes(requestOwner) ||
      !existing.authorizedOwners?.includes(collectorOwner)
    ) {
      throw new Error(
        'Pickup details are assigned to another collector.'
      );
    }

    if (collectorPhone) {
      await db.send(
        new UpdateCommand({
          TableName: DETAILS,
          Key: { id: request.id },
          UpdateExpression:
            'SET collectorContactPhone = :phone, updatedAt = :now',
          ExpressionAttributeValues: {
            ':phone': collectorPhone,
            ':now': new Date().toISOString(),
          },
        })
      );
    }

    return;
  }

  const now = new Date().toISOString();

  const item: DynamoRecord = {
    id: request.id,
    requestId: request.id,
    pickupAddress: request.pickupAddress ?? '',
    contactPhone: request.contactPhone ?? '',
    authorizedOwners: owners,
    createdAt: now,
    updatedAt: now,
    __typename: 'AcceptedCollectionDetails',
  };

  if (collectorPhone) {
    item.collectorContactPhone = collectorPhone;
  }

  try {
    await db.send(
      new PutCommand({
        TableName: DETAILS,
        Item: item,
        ConditionExpression: 'attribute_not_exists(id)',
      })
    );
  } catch (error) {
    if (!isConditionalFailure(error)) throw error;

    const latest = await getRecord<AcceptedCollectionDetails>(
      DETAILS,
      request.id
    );

    if (
      !latest?.authorizedOwners?.includes(requestOwner) ||
      !latest.authorizedOwners.includes(collectorOwner)
    ) {
      throw new Error(
        'Pickup details are assigned to another collector.',
        { cause: error }
      );
    }

    if (collectorPhone) {
      await db.send(
        new UpdateCommand({
          TableName: DETAILS,
          Key: { id: request.id },
          UpdateExpression:
            'SET collectorContactPhone = :phone, updatedAt = :now',
          ExpressionAttributeValues: {
            ':phone': collectorPhone,
            ':now': new Date().toISOString(),
          },
        })
      );
    }
  }
}

async function ensureOfferAccepted(
  offerId: string
): Promise<void> {
  const offer = await getRecord<CollectorOffer>(
    OFFERS,
    offerId
  );

  if (!offer) {
    throw new Error('Offer not found.');
  }

  if (offer.status === 'ACCEPTED') return;

  if (offer.status !== 'PENDING') {
    throw new Error('This offer is no longer available.');
  }

  try {
    await db.send(
      new UpdateCommand({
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
          ':now': new Date().toISOString(),
        },
      })
    );
  } catch (error) {
    if (!isConditionalFailure(error)) throw error;

    const latest = await getRecord<CollectorOffer>(
      OFFERS,
      offerId
    );

    if (latest?.status !== 'ACCEPTED') {
      throw new Error(
        'This offer is no longer available.',
        { cause: error }
      );
    }
  }
}

async function closeOtherOffers(
  requestId: string,
  acceptedOfferId: string
): Promise<void> {
  let lastKey: DynamoRecord | undefined;

  do {
    const page = await db.send(
      new ScanCommand({
        TableName: OFFERS,
        FilterExpression: 'requestId = :requestId',
        ExpressionAttributeValues: {
          ':requestId': requestId,
        },
        ExclusiveStartKey: lastKey,
        ConsistentRead: true,
      })
    );

    const offers = (page.Items ?? []) as CollectorOffer[];

    for (const offer of offers) {
      if (
        offer.id === acceptedOfferId ||
        offer.status !== 'PENDING'
      ) {
        continue;
      }

      try {
        await db.send(
          new UpdateCommand({
            TableName: OFFERS,
            Key: { id: offer.id },
            UpdateExpression:
              'SET #status = :expired, updatedAt = :now',
            ConditionExpression: '#status = :pending',
            ExpressionAttributeNames: {
              '#status': 'status',
            },
            ExpressionAttributeValues: {
              ':expired': 'EXPIRED',
              ':pending': 'PENDING',
              ':now': new Date().toISOString(),
            },
          })
        );
      } catch (error) {
        if (!isConditionalFailure(error)) throw error;
      }
    }

    lastKey = page.LastEvaluatedKey;
  } while (lastKey);
}

async function closeOtherOffersSafely(
  requestId: string,
  acceptedOfferId: string
): Promise<void> {
  try {
    await closeOtherOffers(requestId, acceptedOfferId);
  } catch (error) {
    console.error(
      'Offer accepted, but other-offer cleanup failed:',
      error
    );
  }
}

export const handler = async (event: {
  arguments: { offerId: string };
  identity?: {
    sub?: string;
    username?: string;
  } | null;
}) => {
  // 1. Verify authentication.
  const identity = event.identity;

  if (!identity?.sub || !identity.username) {
    throw new Error('You must be signed in.');
  }

  const collectorOwner =
    `${identity.sub}::${identity.username}`;

  const offerId = event.arguments?.offerId;

  if (!offerId) {
    throw new Error('An offer ID is required.');
  }

  // 2. Verify the caller's application role.
  const userProfile = await getUserProfile(collectorOwner);

  if (!userProfile) {
    throw new Error('Your user profile could not be found.');
  }

  if (userProfile.role !== 'COLLECTOR') {
    throw new Error(
      'Only collector accounts can accept collection offers.'
    );
  }

  // 3. Verify the collector's profile.
  const collector = await getCollectorProfile(collectorOwner);

  if (!collector) {
    throw new Error('Your collector profile could not be found.');
  }

  if (collector.verificationStatus !== 'VERIFIED') {
    throw new Error(
      'Your collector account must be verified before accepting offers.'
    );
  }

  // 4. Retrieve and verify the offer.
  const offer = await getRecord<CollectorOffer>(
    OFFERS,
    offerId
  );

  if (!offer) {
    throw new Error('Offer not found.');
  }

  if (offer.collectorOwner !== collectorOwner) {
    throw new Error(
      'You are not authorized to accept this offer.'
    );
  }

  if (
    offer.status !== 'PENDING' &&
    offer.status !== 'ACCEPTED'
  ) {
    throw new Error('This offer is no longer available.');
  }

  // 5. Retrieve and verify the household request.
  const request = await getRecord<CollectionRequest>(
    REQUESTS,
    offer.requestId
  );

  if (!request || !request.owner) {
    throw new Error(
      'Household request could not be verified.'
    );
  }

  if (offer.requestOwner !== request.owner) {
    throw new Error(
      'The offer does not belong to this household request.'
    );
  }

  if (!request.pickupAddress || !request.contactPhone) {
    throw new Error(
      'The household pickup details are incomplete.'
    );
  }

  // 6. Retrieve matching state.
  const state = await getRecord<MatchingState>(
    STATES,
    offer.requestId
  );

  if (!state) {
    throw new Error('Request state not found.');
  }

  const collectorName =
    collector.collectorName ??
    offer.collectorName ??
    'Verified collector';

  const businessName =
    collector.businessName ??
    offer.businessName ??
    'Independent collector';

  const collectorPhone = collector.phoneNumber ?? null;

  // 7. Handle safe retry if this collector already won.
  if (
    state.status === 'ACCEPTED' &&
    state.assignedCollectorOwner === collectorOwner
  ) {
    await ensureDetails(
      request,
      collectorOwner,
      collectorPhone
    );

    await ensureOfferAccepted(offerId);

    await updateHouseholdRequest(
      request.id,
      collectorName,
      businessName
    );

    await closeOtherOffersSafely(request.id, offerId);

    return 'Offer accepted successfully.';
  }

  if (state.status === 'ACCEPTED') {
    throw new Error(
      'Another collector has already accepted this request.'
    );
  }

  if (state.status !== 'MATCHED') {
    throw new Error('This request is no longer available.');
  }

  // 8. Check current availability before acceptance.
  if (collector.isAvailable !== true) {
    throw new Error(
      'Your collector profile is currently unavailable. Update your availability before accepting this offer.'
    );
  }

  // 9. Atomically accept the offer and protect household details.
  const now = new Date().toISOString();

  const detailsItem: DynamoRecord = {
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
  };

  if (collectorPhone) {
    detailsItem.collectorContactPhone = collectorPhone;
  }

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
            Update: {
              TableName: REQUESTS,
              Key: { id: request.id },
              UpdateExpression:
                'SET #status = :accepted, acceptedCollectorName = :collectorName, acceptedBusinessName = :businessName, updatedAt = :now',
              ConditionExpression: '#status = :matched',
              ExpressionAttributeNames: {
                '#status': 'status',
              },
              ExpressionAttributeValues: {
                ':accepted': 'ACCEPTED',
                ':matched': 'MATCHED',
                ':collectorName': collectorName,
                ':businessName': businessName,
                ':now': now,
              },
            },
          },
          {
            Put: {
              TableName: DETAILS,
              Item: detailsItem,
              ConditionExpression: 'attribute_not_exists(id)',
            },
          },
        ],
      })
    );

    await closeOtherOffersSafely(request.id, offerId);

    return 'Offer accepted successfully.';
  } catch (error) {
    if (!isTransactionFailure(error)) throw error;

    // Check whether this same collector won a concurrent attempt.
    const latestState = await getRecord<MatchingState>(
      STATES,
      offer.requestId
    );

    if (
      latestState?.status === 'ACCEPTED' &&
      latestState.assignedCollectorOwner === collectorOwner
    ) {
      await ensureDetails(
        request,
        collectorOwner,
        collectorPhone
      );

      await ensureOfferAccepted(offerId);

      await updateHouseholdRequest(
        request.id,
        collectorName,
        businessName
      );

      await closeOtherOffersSafely(request.id, offerId);

      return 'Offer accepted successfully.';
    }

    if (latestState?.status === 'ACCEPTED') {
      throw new Error(
        'Another collector has already accepted this request.',
        { cause: error }
      );
    }

    throw new Error(
      'The offer could not be accepted. Please refresh and try again.',
      { cause: error }
    );
  }
};
