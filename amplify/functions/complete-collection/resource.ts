import { defineFunction } from '@aws-amplify/backend'

export const completeCollection = defineFunction({
  name: 'complete-collection',
  entry: './handler.ts',
  resourceGroupName: 'data',
})
