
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

interface CollectionRequest {
  id: string;
  owner?: string;
  status?: string;
  suburb: string;
  wasteType: string;
  quantityKg?: number | null;
  preferredDate?: string | null;
}

interface CollectorProfile {
  id: string;
  owner?: string;
  collectorName?: string | null;
  businessName?: string | null;
  serviceAreas?: string;
  wasteTypes?: string;
  capacityKg?: number | null;
  isAvailable?: boolean;
  verificationStatus?: string;
}

interface MatchingState {
  id: string;
  requestId: string;
  status: string;
}

type CollectorOffer = DynamoRecord & {
  id: string;
  requestId: string;
  requestOwner: string;
  collectorOwner: string;
  collectorName: string | null;
  businessName: string | null;
  verificationStatus: string;
  serviceArea: string;
  suburb: string;
  wasteType: string;
  estimatedQuantityKg: number | null;
  proposedDate: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
  __typename: string;
};

function table(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing environment variable: ${name}`);
  }

  return value;
}

const USERS = table('USER_PROFILE_TABLE');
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

function isTransactionFailure(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    error.name === 'TransactionCanceledException'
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

// Find a user profile using the authenticated owner's identity.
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
    const profile = profiles[0];

    if (profile) return profile;

    lastKey = page.LastEvaluatedKey;
  } while (lastKey);

  return undefined;
}

async function getCollectors(): Promise<CollectorProfile[]> {
  const collectors: CollectorProfile[] = [];
  let lastKey: DynamoRecord | undefined;

  do {
    const page = await db.send(
      new ScanCommand({
        TableName: COLLECTORS,
        ExclusiveStartKey: lastKey,
        ConsistentRead: true,
      })
    );

    collectors.push(
      ...((page.Items ?? []) as CollectorProfile[])
    );

    lastKey = page.LastEvaluatedKey;
  } while (lastKey);

  return collectors;
}

function isOpenStatus(status: unknown): boolean {
  return status === 'PENDING' || status === 'MATCHED';
}

async function createOfferSafely(
  offer: CollectorOffer,
  requestId: string
): Promise<'CREATED' | 'EXISTS' | 'CLOSED'> {
  try {
    await db.send(
      new TransactWriteCommand({
        TransactItems: [
          {
            ConditionCheck: {
              TableName: STATES,
              Key: { id: requestId },
              ConditionExpression:
                '#status IN (:pending, :matched)',
              ExpressionAttributeNames: {
                '#status': 'status',
              },
              ExpressionAttributeValues: {
                ':pending': 'PENDING',
                ':matched': 'MATCHED',
              },
            },
          },
          {
            ConditionCheck: {
              TableName: REQUESTS,
              Key: { id: requestId },
              ConditionExpression:
                'attribute_not_exists(#status) OR #status IN (:pending, :matched)',
              ExpressionAttributeNames: {
                '#status': 'status',
              },
              ExpressionAttributeValues: {
                ':pending': 'PENDING',
                ':matched': 'MATCHED',
              },
            },
          },
          {
            Put: {
              TableName: OFFERS,
              Item: offer,
              ConditionExpression: 'attribute_not_exists(id)',
            },
          },
        ],
      })
    );

    return 'CREATED';
  } catch (error) {
    if (!isTransactionFailure(error) && !isConditionalFailure(error)) {
      throw error;
    }

    const latestState = await getRecord<MatchingState>(
      STATES,
      requestId
    );

    const latestRequest = await getRecord<CollectionRequest>(
      REQUESTS,
      requestId
    );

    if (
      !latestState ||
      !isOpenStatus(latestState.status) ||
      !latestRequest ||
      (
        latestRequest.status != null &&
        !isOpenStatus(latestRequest.status)
      )
    ) {
      return 'CLOSED';
    }

    const existing = await getRecord<CollectorOffer>(
      OFFERS,
      offer.id
    );

    if (existing) {
      return 'EXISTS';
    }
throw new Error(
  'Could not safely create the collector offer. Please try again.',
  { cause: error }
);
  }
}

export const handler = async (event: {
  arguments: { requestId: string };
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

  const householdOwner =
    `${identity.sub}::${identity.username}`;

  // 2. Verify request ID.
  const requestId = event.arguments?.requestId;

  if (!requestId) {
    throw new Error('A collection request ID is required.');
  }

  // 3. Verify the caller's application role.
  const userProfile = await getUserProfile(householdOwner);

  if (!userProfile) {
    throw new Error('Your user profile could not be found.');
  }

  if (userProfile.role !== 'HOUSEHOLD') {
    throw new Error(
      'Only household accounts can request collector matching.'
    );
  }

  // 4. Retrieve the collection request.
  const request = await getRecord<CollectionRequest>(
    REQUESTS,
    requestId
  );

  if (!request) {
    throw new Error('Collection request not found.');
  }

  // 5. Confirm the request belongs to this household.
  if (request.owner !== householdOwner) {
    throw new Error(
      'You cannot match another household’s request.'
    );
  }

  // 6. Reject closed requests before initializing state.
  if (
    request.status != null &&
    !isOpenStatus(request.status)
  ) {
    throw new Error(
      'This request has already been accepted or closed.'
    );
  }

  // 7. Retrieve or initialize internal matching state.
  let state = await getRecord<MatchingState>(
    STATES,
    requestId
  );

  if (!state) {
    const now = new Date().toISOString();

    const initialStatus =
      request.status === 'MATCHED' ? 'MATCHED' : 'PENDING';

    try {
      await db.send(
        new PutCommand({
          TableName: STATES,
          Item: {
            id: requestId,
            requestId,
            status: initialStatus,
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

    state = await getRecord<MatchingState>(
      STATES,
      requestId
    );
  }

  if (!state) {
    throw new Error(
      'Could not initialize request matching.'
    );
  }

  if (!isOpenStatus(state.status)) {
    throw new Error(
      'This request has already been accepted or closed.'
    );
  }

  // 8. Retrieve collector profiles.
  const collectors = await getCollectors();

  // 9. Find suitable collectors.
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

  // 10. Create offers safely.
  for (const collector of suitableCollectors) {
    const collectorOwner = collector.owner;

    if (!collectorOwner) continue;

    const offerId = `${requestId}-${collectorOwner}`;

    const existingOffer = await getRecord<CollectorOffer>(
      OFFERS,
      offerId
    );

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

    const offer: CollectorOffer = {
      id: offerId,
      requestId,
      requestOwner: householdOwner,
      collectorOwner,

      // Limited public collector information.
      collectorName: collector.collectorName ?? null,
      businessName: collector.businessName ?? null,
      verificationStatus: collector.verificationStatus ?? '',
      serviceArea: request.suburb,

      suburb: request.suburb,
      wasteType: request.wasteType,
      estimatedQuantityKg: request.quantityKg ?? null,
      proposedDate: request.preferredDate ?? null,
      status: 'PENDING',

      createdAt: now,
      updatedAt: now,
      __typename: 'CollectorOffer',
    };

    const result = await createOfferSafely(
      offer,
      requestId
    );

    if (result === 'CLOSED') {
      throw new Error(
        'This request was accepted or closed while matching was in progress.'
      );
    }

    if (result === 'CREATED') {
      offersCreated++;
      availableOffers++;
    } else {
      const latestOffer = await getRecord<CollectorOffer>(
        OFFERS,
        offerId
      );

      if (
        latestOffer?.status === 'PENDING' ||
        latestOffer?.status === 'ACCEPTED'
      ) {
        availableOffers++;
      }
    }
  }

  // 11. Update internal state if usable offers exist.
  if (availableOffers > 0 && state.status === 'PENDING') {
    try {
      await db.send(
        new UpdateCommand({
          TableName: STATES,
          Key: { id: requestId },
          UpdateExpression:
            'SET #status = :matched, updatedAt = :now',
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

      state.status = 'MATCHED';
    } catch (error) {
      if (!isConditionalFailure(error)) throw error;

      state = await getRecord<MatchingState>(
        STATES,
        requestId
      );

      if (
        state?.status !== 'MATCHED' &&
        state?.status !== 'ACCEPTED'
      ) {
      throw new Error(
  'Could not update the matching status.',
  { cause: error }
);
      }
    }
  }

  // 12. Update household-visible request status safely.
  if (availableOffers > 0) {
    const latestState = await getRecord<MatchingState>(
      STATES,
      requestId
    );

    if (latestState?.status === 'MATCHED') {
      try {
        await db.send(
          new UpdateCommand({
            TableName: REQUESTS,
            Key: { id: requestId },
            UpdateExpression:
              'SET #status = :matched, updatedAt = :now',
            ConditionExpression:
              'attribute_not_exists(#status) OR #status = :pending OR #status = :matched',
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

        const latestRequest = await getRecord<CollectionRequest>(
          REQUESTS,
          requestId
        );

        if (
          latestRequest?.status !== 'ACCEPTED' &&
          latestRequest?.status !== 'IN_PROGRESS' &&
          latestRequest?.status !== 'COMPLETED' &&
          latestRequest?.status !== 'CANCELLED' &&
          latestRequest?.status !== 'MATCHED'
        ) {
        throw new Error(
  'Could not update the household request status.',
  { cause: error }
);
        }
      }
    }
  }

  // 13. Return a clear result.
  if (offersCreated > 0) {
    return `${offersCreated} collector offer(s) created successfully.`;
  }

  if (availableOffers > 0) {
    return 'Matching already exists. No new offers were needed.';
  }

  return 'No suitable verified collectors were found.';
};
