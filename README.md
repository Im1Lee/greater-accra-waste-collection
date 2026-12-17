# WasteConnect

**Making Household Waste Collection Easier to Find in Greater Accra, Ghana.**

WasteConnect is a web application designed to connect households with independent waste collectors in Greater Accra, Ghana. It provides a structured platform where households can request waste collection services, collectors can receive relevant offers, and administrators can manage collector verification.

The project aims to improve access to household waste collection services, support independent collectors, and contribute to cleaner communities through technology.

**Live Application:** https://main.d28uvwb1b1tuqr.amplifyapp.com/

**Demo Video:** https://youtu.be/uV0oeMVtQuU

**Competition:** AWS Amplify Your Ideas Competition 2026

**Category:** Social Good (`#social-good`)

## The Problem

Finding a reliable household waste collection service can be challenging in some communities. Households may not know which collectors serve their areas, while independent collectors may struggle to connect with households that need their services.

WasteConnect addresses this gap by providing a digital platform that brings households and collectors together through a request-and-matching workflow.

## Key Features

### Household Dashboard
- Create an account and manage a household profile.
- Submit waste collection requests.
- Specify waste type, estimated quantity, pickup location, and contact details.
- View and track collection request statuses.
- Review relevant collection updates.

### Collector Dashboard
- Register and create a collector profile.
- Specify service areas and accepted waste types.
- Set collection capacity and availability.
- Receive and review matched collection offers.
- Accept suitable collection offers.

### Administrator Dashboard
- Review collector profiles.
- Verify or reject collector verification requests.
- Help ensure that only eligible collectors participate in the matching process.

## How the Matching Works

WasteConnect uses a backend matching process to identify collectors who are suitable for household requests.

The matching process considers:
- Collector verification status.
- Service area.
- Accepted waste types.
- Collection capacity.
- Current availability.

AWS Lambda handles the matching and offer-related backend operations, helping keep these decisions within the backend rather than relying solely on frontend logic.

## Technology Stack

**Frontend**
- React
- TypeScript
- Vite
- Tailwind CSS
- Lucide React

**AWS Backend and Cloud Services**
- AWS Amplify Gen 2
- Amazon Cognito – Authentication.
- AWS AppSync – GraphQL API.
- Amazon DynamoDB – Data storage.
- AWS Lambda – Backend functions and application workflows.
- AWS Amplify Hosting – Frontend hosting.

## Application Architecture

The frontend communicates with the AWS Amplify backend to support authentication, data operations, and application workflows.

Amazon Cognito manages user authentication, while AWS AppSync and Amazon DynamoDB support application data access and storage. AWS Lambda functions handle operations such as collector matching and offer acceptance.

Role-based authorization helps separate household, collector, and administrator activities.

## Running the Project Locally

### Requirements
- Node.js 22 or later.
- npm.
- Git.
- Access to a compatible deployed AWS Amplify backend.

### 1. Clone the repository

```bash
git clone https://github.com/Im1Lee/greater-accra-waste-collection.git
```

Navigate into the project directory:

```bash
cd greater-accra-waste-collection
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Amplify outputs

Obtain the appropriate `amplify_outputs.json` file for the backend you are authorized to use.

For the existing sandbox, the backend owner can generate it using:

```bash
npx ampx generate outputs --stack amplify-greateraccrawastecollection-Rose-sandbox-ca8ce0a829 --profile default --format json --out-dir .
```

The application requires a compatible deployed Amplify backend to use authentication and data features.

### 4. Start the development server

```bash
npm run dev
```

### 5. Create a production build

```bash
npm run build
```

**Note:** `amplify_outputs.json` is generated configuration and is intentionally excluded from Git. It contains AWS resource identifiers and configuration, not AWS access credentials.

## Deployment

The frontend is hosted through AWS Amplify Hosting.

To deploy frontend changes:

1. Build the application in an environment with the correct `amplify_outputs.json`.
2. Generate the production build using `npm run build`.
3. Upload the contents of the `dist/` directory through the AWS Amplify Console.

The current Hosting app uses manual deployment. Therefore, pushing code to GitHub does not automatically publish a new frontend build.

Backend changes require the appropriate AWS Amplify backend deployment process.

Never commit AWS access keys, secret keys, or local AWS credential files to this repository.

## Security and Demo Accounts

The administrator dashboard is restricted to users in the Cognito `ADMINS` group.

For public demonstrations:
- Use test accounts.
- Use fictional household addresses and request details.
- Do not expose personal contact information or real customer records.
- Keep AWS credentials and other sensitive configuration private.

## Project Status

WasteConnect was developed as an entry for the AWS Amplify Your Ideas Competition 2026 under the Social Good category.

The project demonstrates how cloud-based technology can support local service providers and help households access essential waste collection services.

## Project Links

- **Live Application:** https://main.d28uvwb1b1tuqr.amplifyapp.com/
- **GitHub Repository:** https://github.com/Im1Lee/greater-accra-waste-collection
- **YouTube Demonstration:** https://youtu.be/uV0oeMVtQuU

## License

This project is distributed under the MIT License. See [LICENSE](LICENSE) for details.