import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb'

const db = DynamoDBDocumentClient.from(new DynamoDBClient({}))
const collectorTable = process.env.COLLECTOR_PROFILE_TABLE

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

  return status === 'VERIFIED'
    ? 'Collector verified successfully.'
    : 'Collector profile rejected.'
}
