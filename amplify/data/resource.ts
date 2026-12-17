
import {
  a,
  defineData,
  type ClientSchema,
} from '@aws-amplify/backend';

import { acceptCollectorOffer } from '../functions/accept-collector-offer/resource';
import { matchCollectors } from '../functions/match-collectors/resource';
import { postConfirmation } from '../auth/post-confirmation/resource';
import { verifyCollector } from '../functions/verify-collector/resource';
import { completeCollection } from '../functions/complete-collection/resource';

const schema = a.schema({

  // User account profile.
  UserProfile: a.model({
    owner: a.string().authorization(allow => [
      allow.owner().to(['read']),
    ]),
    fullName: a.string().required(),
    phoneNumber: a.string(),
    role: a.string().authorization(allow => [
      allow.owner().to(['read']),
    ]),
    suburb: a.string(),
    city: a.string(),
  }).authorization(allow => [
    allow.owner(),
  ]),

  // Private collector profile.
  CollectorProfile: a.model({
    owner: a.string().authorization(allow => [
      allow.owner().to(['read']),
      allow.groups(['ADMINS']).to(['read']),
    ]),
    collectorName: a.string(),
    businessName: a.string(),
    phoneNumber: a.string(),
    serviceAreas: a.string(),
    wasteTypes: a.string(),
    capacityKg: a.float(),
    isAvailable: a.boolean(),
    verificationStatus: a.string().authorization(allow => [
      allow.owner().to(['read']),
      allow.groups(['ADMINS']).to(['read']),
    ]),
  }).authorization(allow => [
    allow.owner(),
    allow.groups(['ADMINS']).to(['read']),
  ]),

  // Household collection requests.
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

    status: a.string().authorization(allow => [
      allow.owner().to(['read']),
    ]),

    acceptedCollectorName: a.string().authorization(allow => [
      allow.owner().to(['read']),
    ]),

    acceptedBusinessName: a.string().authorization(allow => [
      allow.owner().to(['read']),
    ]),
  }).authorization(allow => [
    allow.owner(),
  ]),

  // Internal matching and acceptance state.
  // No direct client authorization; Lambda functions access DynamoDB.
   CollectionRequestState: a.model({
    owner: a.string(),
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
    allow.ownerDefinedIn('owner').to(['read']),
  ]),

  // Limited information visible to the household and receiving collector.
  CollectorOffer: a.model({
    requestId: a.string().required(),
    requestOwner: a.string().required(),
    collectorOwner: a.string().required(),

    collectorName: a.string(),
    businessName: a.string(),
    verificationStatus: a.string(),
    serviceArea: a.string(),

    suburb: a.string().required(),
    wasteType: a.string().required(),
    estimatedQuantityKg: a.float(),
    proposedDate: a.datetime(),

    status: a.enum([
      'PENDING',
      'ACCEPTED',
      'COMPLETED',
      'DECLINED',
      'EXPIRED',
    ]),
  }).authorization(allow => [
    allow.ownerDefinedIn('requestOwner').to(['read']),
    allow.ownerDefinedIn('collectorOwner').to(['read']),
  ]),

  // Private details shared only with the household and winning collector.
  AcceptedCollectionDetails: a.model({
    requestId: a.string().required(),
    pickupAddress: a.string().required(),
    contactPhone: a.string().required(),
    collectorContactPhone: a.string(),
    authorizedOwners: a.string().array().required(),
  }).authorization(allow => [
    allow.ownersDefinedIn('authorizedOwners').to(['read']),
  ]),

  // Match suitable collectors to a household request.
  setCollectorVerification: a.mutation()
    .arguments({
      collectorId: a.id().required(),
      status: a.enum(['VERIFIED', 'REJECTED']),
    })
    .returns(a.string())
    .authorization(allow => [
      allow.groups(['ADMINS']),
    ])
    .handler(a.handler.function(verifyCollector)),

  // Match suitable collectors to a household request.
  matchCollectors: a.mutation()
    .arguments({
      requestId: a.id().required(),
    })
    .returns(a.string())
    .authorization(allow => [
      allow.authenticated(),
    ])
    .handler(a.handler.function(matchCollectors)),

  // Accept a collector's offer.
  acceptCollectorOffer: a.mutation()
    .arguments({
      offerId: a.id().required(),
    })
    .returns(a.string())
    .authorization(allow => [
      allow.authenticated(),
    ])
    .handler(a.handler.function(acceptCollectorOffer)),

  // Complete an accepted collection as its assigned collector.
  completeCollection: a.mutation()
    .arguments({
      offerId: a.id().required(),
    })
    .returns(a.string())
    .authorization(allow => [
      allow.authenticated(),
    ])
    .handler(a.handler.function(completeCollection)),

}).authorization(allow => [
  allow.resource(postConfirmation),
]);

export type Schema = ClientSchema<typeof schema>;

export const data = defineData({
  schema,
});
