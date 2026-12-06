
import { defineFunction } from '@aws-amplify/backend';

export const matchCollectors = defineFunction({
  name: 'match-collectors',
  entry: './handler.ts',
});
