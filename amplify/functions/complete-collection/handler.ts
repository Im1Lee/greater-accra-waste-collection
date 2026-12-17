import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import {
  DynamoDBDocumentClient,
  GetCommand,
  TransactWriteCommand,
} from '@aws-sdk/lib-dynamodb'

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}))

const collectorTable = process.env.COLLECTOR_PROFILE_TABLE
const requestTable = process.env.COLLECTION_REQUEST_TABLE
const stateTable = process.env.COLLECTION_REQUEST_STATE_TABLE
const offerTable = process.env.COLLECTOR_OFFER_TABLE

interface RecordWithStatus {
  id: string
  requestId?: string
  requestOwner?: string
  status?: string
  collectorOwner?: string
  assignedCollectorOwner?: string
  owner?: string
}

async function getRecord<T>(tableName: string | undefined, id: string) {
  if (!tableName) throw new Error('Collection storage is not configured.')
  const result = await db.send(new GetCommand({
    TableName: tableName,
    Key: { id },
    ConsistentRead: true,
  }))
  return result.Item as T | undefined
}

export const handler = async (event: {
  arguments?: { offerId?: string }
  identity?: { sub?: string; username?: string } | null
}) => {
  const identity = event.identity
  if (!identity?.sub || !identity.username) throw new Error('You must be signed in.')

  const offerId = event.arguments?.offerId
  if (!offerId) throw new Error('An accepted offer ID is required.')

  const collectorOwner = `${identity.sub}::${identity.username}`
  const collector = await getRecord<{ owner?: string }>(collectorTable, identity.sub)
  if (!collector || collector.owner !== collectorOwner) {
    throw new Error('Only the assigned collector can complete this collection.')
  }

  const offer = await getRecord<RecordWithStatus>(offerTable, offerId)
  if (!offer || offer.collectorOwner !== collectorOwner) {
    throw new Error('This offer does not belong to your collector account.')
  }
  if (offer.status === 'COMPLETED') return 'Collection already marked completed.'
  if (offer.status !== 'ACCEPTED') {
    throw new Error('Only an accepted offer can be marked completed.')
  }
  const requestId = offer.requestId
  if (!requestId) throw new Error('This offer is missing its request reference.')

  const [request, state] = await Promise.all([
    getRecord<RecordWithStatus>(requestTable, requestId),
    getRecord<RecordWithStatus>(stateTable, requestId),
  ])
  if (!request || request.owner !== offer.requestOwner) {
    throw new Error('The household request could not be verified.')
  }
  if (!state || state.assignedCollectorOwner !== collectorOwner) {
    throw new Error('You are not the collector assigned to this request.')
  }
  if (request.status === 'COMPLETED' && state.status === 'COMPLETED') {
    return 'Collection already marked completed.'
  }
  if (!['ACCEPTED', 'IN_PROGRESS'].includes(request.status ?? '') ||
      !['ACCEPTED', 'IN_PROGRESS'].includes(state.status ?? '')) {
    throw new Error('This collection is not in a state that can be completed.')
  }

  const now = new Date().toISOString()
  try {
    await db.send(new TransactWriteCommand({
      TransactItems: [
        {
          Update: {
            TableName: requestTable,
            Key: { id: requestId },
            UpdateExpression: 'SET #status = :completed, updatedAt = :now',
            ConditionExpression: '#owner = :requestOwner AND #status IN (:accepted, :inProgress)',
            ExpressionAttributeNames: { '#status': 'status', '#owner': 'owner' },
            ExpressionAttributeValues: {
              ':completed': 'COMPLETED',
              ':accepted': 'ACCEPTED',
              ':inProgress': 'IN_PROGRESS',
              ':requestOwner': offer.requestOwner,
              ':now': now,
            },
          },
        },
        {
          Update: {
            TableName: stateTable,
            Key: { id: requestId },
            UpdateExpression: 'SET #status = :completed, updatedAt = :now',
            ConditionExpression: 'assignedCollectorOwner = :collectorOwner AND #status IN (:accepted, :inProgress)',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: {
              ':completed': 'COMPLETED',
              ':accepted': 'ACCEPTED',
              ':inProgress': 'IN_PROGRESS',
              ':collectorOwner': collectorOwner,
              ':now': now,
            },
          },
        },
        {
          Update: {
            TableName: offerTable,
            Key: { id: offerId },
            UpdateExpression: 'SET #status = :completed, updatedAt = :now',
            ConditionExpression: 'collectorOwner = :collectorOwner AND #status = :accepted',
            ExpressionAttributeNames: { '#status': 'status' },
            ExpressionAttributeValues: {
              ':completed': 'COMPLETED',
              ':accepted': 'ACCEPTED',
              ':collectorOwner': collectorOwner,
              ':now': now,
            },
          },
        },
      ],
    }))
  } catch (error) {
    const latest = await getRecord<RecordWithStatus>(stateTable, requestId)
    if (latest?.status === 'COMPLETED' && latest.assignedCollectorOwner === collectorOwner) {
      return 'Collection already marked completed.'
    }
    throw new Error('The collection could not be marked completed. Refresh and try again.', { cause: error })
  }

  return 'Collection marked completed.'
}
