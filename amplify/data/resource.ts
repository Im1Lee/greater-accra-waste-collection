
import {
  a,
  defineData,
  type ClientSchema,
} from '@aws-amplify/backend';

import { acceptCollectorOffer } from '../functions/accept-collector-offer/resource';
import { matchCollectors } from '../functions/match-collectors/resource';
  const schema = a.schema({
  UserProfile: a.model({
    fullName: a.string().required(),
    phoneNumber: a.string(),
    role: a.enum(['HOUSEHOLD', 'COLLECTOR']),
    suburb: a.string(),
    city: a.string(),
  }).authorization(allow => [
    allow.owner(),
  ]),
CollectorProfile: a.model({
  owner: a.string().authorization(allow => [
    allow.owner().to(['read']),
  ]),
  businessName: a.string(),
  phoneNumber: a.string(),
  serviceAreas: a.string(),
  wasteTypes: a.string(),
  capacityKg: a.float(),
  isAvailable: a.boolean(),
  verificationStatus: a.string().authorization(allow => [
    allow.owner().to(['read']),
  ]),
}).authorization(allow => [
  allow.owner(),
]),


  CollectionRequest: a.model({
    owner: a.string().authorization(allow => [
      allow.owner().to(['read']),
    ]),
    wasteType: a.string().required(),
    description: a.string(),
    quantityKg: a.float(),
    pickupAddress: a.string().required(),
    contactPhone: a.string().required(),
    suburb: a.string().required(),
    latitude: a.float(),
    longitude: a.float(),
    preferredDate: a.datetime(),
  }).authorization(allow => [
    allow.owner(),
  ]),

  CollectionRequestState: a.model({
  requestId: a.string().required(),
  status: a.enum([
    'PENDING',
    'MATCHED',
    'ACCEPTED',
    'IN_PROGRESS',
    'COMPLETED',
    'CANCELLED',
  ]),
  assignedCollectorId: a.string(),
  assignedCollectorOwner: a.string(),
}).authorization(allow => [
  allow.groups(['BACKEND_ONLY']).to(['read']),
]),
  CollectorOffer: a.model({
    requestId: a.string().required(),
    collectorOwner: a.string().required(),
    suburb: a.string().required(),
    wasteType: a.string().required(),
    estimatedQuantityKg: a.float(),
    proposedDate: a.datetime(),
    status: a.enum([
      'PENDING',
      'ACCEPTED',
      'DECLINED',
      'EXPIRED',
    ]),
  }).authorization(allow => [
    allow.ownerDefinedIn('collectorOwner').to(['read']),
  ]),

  AcceptedCollectionDetails: a.model({
    requestId: a.string().required(),
    pickupAddress: a.string().required(),
    contactPhone: a.string().required(),
    authorizedOwners: a.string().array().required(),
  }).authorization(allow => [
    allow.ownersDefinedIn('authorizedOwners').to(['read']),
  ]),

  matchCollectors: a.mutation()
    .arguments({
      requestId: a.id().required(),
    })
    .returns(a.string())
    .authorization(allow => [
      allow.authenticated(),
    ])
    .handler(a.handler.function(matchCollectors)),

  acceptCollectorOffer: a.mutation()
    .arguments({
      offerId: a.id().required(),
    })
    .returns(a.string())
    .authorization(allow => [
      allow.authenticated(),
    ])
    .handler(a.handler.function(acceptCollectorOffer)),
});

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
});
