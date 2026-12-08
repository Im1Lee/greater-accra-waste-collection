
import type { PostConfirmationTriggerHandler } from 'aws-lambda';

import { Amplify } from 'aws-amplify';
import { generateClient } from 'aws-amplify/data';

import { getAmplifyDataClientConfig } from '@aws-amplify/backend/function/runtime';
import { env } from '$amplify/env/post-confirmation';

import type { Schema } from '../../data/resource';

const { resourceConfig, libraryOptions } =
  await getAmplifyDataClientConfig(env);

Amplify.configure(resourceConfig, libraryOptions);

const client = generateClient<Schema>();

export const handler: PostConfirmationTriggerHandler = async (event) => {

  // Only process newly confirmed user accounts.
  if (event.triggerSource !== 'PostConfirmation_ConfirmSignUp') {
    return event;
  }

  // Validate the account role supplied during confirmation.
  const role = event.request.clientMetadata?.role;

  if (role !== 'HOUSEHOLD' && role !== 'COLLECTOR') {
    throw new Error('Invalid or missing account role.');
  }

  const attributes = event.request.userAttributes;

  const userId = attributes.sub;
  const fullName = attributes.name;

  if (!userId || !fullName) {
    throw new Error('Required user information is missing.');
  }

  // Match the owner identity format used by the existing handlers.
  const owner = `${userId}::${event.userName}`;

  // Check whether the user profile already exists.
  const { data: existingUser, errors: userLookupErrors } =
    await client.models.UserProfile.get({
      id: userId,
    });

  if (userLookupErrors?.length) {
    throw new Error('Could not check the existing user profile.', {
      cause: userLookupErrors,
    });
  }

  // Create the user profile if it does not already exist.
  if (!existingUser) {
    const { errors } = await client.models.UserProfile.create({
      id: userId,
      owner,
      fullName,
      role,
      phoneNumber: attributes.phone_number,
    });

    if (errors?.length) {
      throw new Error('Could not create the user profile.', {
        cause: errors,
      });
    }
  }

  // Create a collector profile only for collector accounts.
  if (role === 'COLLECTOR') {

    const { data: existingCollector, errors: collectorLookupErrors } =
      await client.models.CollectorProfile.get({
        id: userId,
      });

    if (collectorLookupErrors?.length) {
      throw new Error('Could not check the collector profile.', {
        cause: collectorLookupErrors,
      });
    }

    if (!existingCollector) {
      const { errors } = await client.models.CollectorProfile.create({
        id: userId,
        owner,
        collectorName: fullName,
        phoneNumber: attributes.phone_number,
        isAvailable: false,
        verificationStatus: 'PENDING',
      });

      if (errors?.length) {
        throw new Error('Could not create the collector profile.', {
          cause: errors,
        });
      }
    }
  }

  return event;
};
