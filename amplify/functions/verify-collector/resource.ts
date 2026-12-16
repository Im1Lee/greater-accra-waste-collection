import { defineFunction } from '@aws-amplify/backend'

export const verifyCollector = defineFunction({
  name: 'verify-collector',
  entry: './handler.ts',
  resourceGroupName: 'data',
})
