import { defineFunction } from '@aws-amplify/backend';

export const acceptCollectorOffer = defineFunction({
  name: 'accept-collector-offer',
  entry: './handler.ts',
  resourceGroupName: 'data'
});