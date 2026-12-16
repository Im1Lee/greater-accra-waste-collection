# WasteConnect

WasteConnect is a household waste collection and collector-matching app for communities in Greater Accra, Ghana. Households can submit pickup requests and track their status. Collectors can maintain a profile, set service areas and capacity, and review matched offers. Administrators can review collector verification requests.

**Live app:** [https://main.d28uvwb1b1tuqr.amplifyapp.com/](https://main.d28uvwb1b1tuqr.amplifyapp.com/)
**Competition category:** Social Good (`#social-good`)

## What it does

- Household, collector, and administrator sign-in with role-based dashboards.
- Household collection requests saved to the Amplify data backend.
- Collector matching based on service area, waste type, availability, capacity, and verification status.
- Collector offer acceptance and request status updates.
- Administrator workflow for verifying or rejecting collector profiles.
- Amplify Auth and Data backed by AWS services.

## Built with

- React, TypeScript, Vite, and Tailwind CSS
- AWS Amplify Gen 2, Cognito, AppSync, DynamoDB, and Lambda

## Run locally

Requirements: Node.js 22 or later and npm.

1. Clone this repository and install dependencies:

   ```sh
   npm install
   ```

2. Obtain the Amplify outputs file for the backend you are authorized to use. For the existing sandbox, the backend owner can generate it with `npx ampx generate outputs --stack amplify-greateraccrawastecollection-Rose-sandbox-ca8ce0a829 --profile default --format json --out-dir .`.

3. Start the local app:

   ```sh
   npm run dev
   ```

4. Create a production build:

   ```sh
   npm run build
   ```

`amplify_outputs.json` is generated configuration and is intentionally excluded from Git. It contains resource identifiers, not AWS credentials. The app requires a compatible deployed Amplify backend to sign in and use data features.

## Deploying the front end

Build the app in an environment with the correct `amplify_outputs.json`, then deploy the contents of `dist/` to the AWS Amplify Hosting app configured for this project. The current Hosting app uses a manual deployment, so a new build must be uploaded from the Amplify Console after frontend changes. The client uses the configured Amplify Auth and Data resources. Do not commit AWS access keys, secret keys, or local AWS credential files.

## Security and demo accounts

The administrator dashboard is restricted to users in the Cognito `ADMINS` group. Do not publish personal contact information, real household addresses, or real customer records in screenshots or the demo video. Use test accounts and fictional request details for public demonstrations.

## License

This project is distributed under the MIT License. See [LICENSE](LICENSE).
