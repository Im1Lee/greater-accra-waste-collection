import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, ScanCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb'
import { InvokeCommand, LambdaClient } from '@aws-sdk/client-lambda'

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}))
const lambda = new LambdaClient({})
const collectorTable = process.env.COLLECTOR_PROFILE_TABLE
const requestTable = process.env.COLLECTION_REQUEST_TABLE
const matchFunctionName = process.env.MATCH_COLLECTORS_FUNCTION_NAME

interface CollectionRequest {
  id: string
  owner?: string
  status?: string
}

function getOwnerIdentity(owner?: string) {
  if (!owner) return undefined
  const separator = owner.indexOf('::')
  if (separator < 1 || separator === owner.length - 2) return undefined
  return {
    sub: owner.slice(0, separator),
    username: owner.slice(separator + 2),
  }
}

async function rematchOpenRequests() {
  if (!requestTable || !matchFunctionName) {
    console.error('Matching refresh is not configured.')
    return
  }

  let lastKey: Record<string, unknown> | undefined
  do {
    const page = await db.send(new ScanCommand({
      TableName: requestTable,
      ProjectionExpression: 'id, #owner, #status',
      ExpressionAttributeNames: { '#owner': 'owner', '#status': 'status' },
      ExclusiveStartKey: lastKey,
      ConsistentRead: true,
    }))

    for (const request of (page.Items ?? []) as CollectionRequest[]) {
      if (request.status && !['PENDING', 'MATCHED'].includes(request.status)) continue
      const identity = getOwnerIdentity(request.owner)
      if (!identity) continue

      try {
        const result = await lambda.send(new InvokeCommand({
          FunctionName: matchFunctionName,
          InvocationType: 'RequestResponse',
          Payload: Buffer.from(JSON.stringify({
            arguments: { requestId: request.id },
            identity,
          })),
        }))

        if (result.FunctionError) {
          console.error(`Could not rematch request ${request.id}:`, Buffer.from(result.Payload ?? []).toString())
        }
      } catch (error) {
        // Verification has already succeeded. Keep that result while logging
        // any individual request that could not be rematched.
        console.error(`Could not rematch request ${request.id}:`, error)
      }
    }

    lastKey = page.LastEvaluatedKey
  } while (lastKey)
}

type VerificationStatus = 'VERIFIED' | 'REJECTED'

export const handler = async (event: {
  arguments?: { collectorId?: string; status?: VerificationStatus }
  identity?: { groups?: string[] | null; claims?: Record<string, unknown> | null } | null
}) => {
  const claimGroups = event.identity?.claims?.['cognito:groups']
  const groups = event.identity?.groups ?? (Array.isArray(claimGroups) ? claimGroups : [])

  if (!groups.includes('ADMINS')) {
    throw new Error('Only administrators can review collector profiles.')
  }

  const collectorId = event.arguments?.collectorId
  const status = event.arguments?.status

  if (!collectorTable) throw new Error('Collector profile storage is not configured.')
  if (!collectorId) throw new Error('A collector profile ID is required.')
  if (status !== 'VERIFIED' && status !== 'REJECTED') {
    throw new Error('Choose either verified or rejected.')
  }

  try {
    await db.send(new UpdateCommand({
      TableName: collectorTable,
      Key: { id: collectorId },
      UpdateExpression: 'SET verificationStatus = :status, updatedAt = :now',
      ConditionExpression: 'attribute_exists(id)',
      ExpressionAttributeValues: {
        ':status': status,
        ':now': new Date().toISOString(),
      },
    }))
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'name' in error && error.name === 'ConditionalCheckFailedException') {
      throw new Error('Collector profile not found.')
    }
    throw error
  }

  // Requests created before this collector was verified may have had no
  // eligible matches. Retry all still-open requests after verification.
  if (status === 'VERIFIED') await rematchOpenRequests()

  return status === 'VERIFIED'
    ? 'Collector verified successfully.'
    : 'Collector profile rejected.'
}
