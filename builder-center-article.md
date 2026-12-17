# WasteConnect: Making Household Waste Collection Easier to Find in Greater Accra

**Category:** Social Good (`#social-good`)

## Introduction

Managing household waste is an everyday challenge in many communities across Greater Accra, Ghana. However, arranging a waste collection service is not always straightforward. Households may struggle to identify collectors who operate within their communities, while independent waste collectors may find it difficult to connect with households that need their services.

This gap between households and available waste collection services inspired **WasteConnect**, a web application designed to make household waste collection more accessible, organised, and convenient.

WasteConnect brings households and independent waste collectors together through a request-and-matching system. Rather than relying entirely on informal contacts to arrange collection, households can submit service requests, while collectors can create profiles that describe the services they provide.

The project explores how cloud technology can support a more organised approach to local waste collection and contribute to cleaner communities.

## Building the solution with AWS Amplify

WasteConnect was developed using React, TypeScript, and Vite for the frontend, with AWS Amplify Gen 2 providing the backend infrastructure.

The application uses several AWS services, including:

- **Amazon Cognito:** Handles user authentication and supports the different account roles.
- **AWS AppSync:** Provides the GraphQL API through which the application communicates with its backend data.
- **Amazon DynamoDB:** Stores user profiles, collector information, household requests, offers, and related records.
- **AWS Lambda:** Runs backend operations such as collector matching and offer acceptance.
- **AWS Amplify:** Brings the backend resources together and simplifies the development and deployment workflow.

The application has three main user roles: households, collectors, and administrators.

Households can create accounts, submit collection requests, specify the type and estimated quantity of waste, provide pickup locations and contact information, and monitor their requests.

Collectors can register, create service profiles, specify the areas they cover, indicate the types of waste they handle, set their collection capacity, and manage their availability. They can also review offers generated for requests that match their profiles.

Administrators have a separate responsibility: reviewing and verifying collector profiles before those collectors become eligible for matching.

This role-based structure helps ensure that each user interacts with the features and information relevant to their responsibilities.

## The key idea: Matching the right collector to the right request

One of the most important design decisions in WasteConnect was how to match household requests with suitable collectors.

A simple location-based matching system would not be sufficient. A collector might operate in a particular community but may not handle the type or quantity of waste a household wants collected. Similarly, a collector who is not currently available should not receive an offer simply because their location matches.

WasteConnect therefore considers multiple conditions when matching requests. These include the collector's verification status, service area, accepted waste types, collection capacity, and availability.

The matching process is handled through an AWS Lambda backend function. This keeps the matching decision within the backend rather than relying only on frontend logic.

When a household submits a request, the system can evaluate eligible collector profiles and generate relevant offers. Collectors can then review those offers and respond through their dashboard.

This approach provides a foundation for a more organised connection between households and local waste collection providers.

## Designing with access control in mind

Another important part of the development process was ensuring that different users have appropriate access to application features and information.

Households, collectors, and administrators do not have the same responsibilities. Their dashboards and permitted actions therefore need to reflect their roles.

WasteConnect uses authentication and backend authorization rules to support this separation. Sensitive information, particularly household pickup and contact details, must only be accessible to the appropriate parties involved in a collection.

For operations that require additional checks across records, backend functions help enforce the necessary conditions. This is important because hiding a button on the frontend is not enough to protect an application. Access restrictions must also be enforced at the backend level.

## An important lesson for other builders

One lesson I learned while developing WasteConnect is that defining user roles and data permissions early can make the entire development process easier.

Before building the dashboards, it is useful to understand what each user should be able to create, view, update, and access. This helps guide the database structure, authorization rules, and application navigation.

I also learned the importance of thinking beyond individual screens. A household request is connected to several other activities: finding eligible collectors, generating offers, accepting an offer, and eventually completing the collection. These activities need to work together as one workflow.

For developers building similar applications with AWS Amplify, I would recommend defining the main user journeys first, organising the data models around those journeys, and using backend functions for operations that require multiple checks or coordinated updates.

## Challenges, lessons, and future improvements

Developing WasteConnect helped me understand that building a functional application involves more than creating an attractive interface. Authentication, data relationships, permissions, backend operations, and deployment all need to work together.

One of the lessons I took away was the importance of testing the backend alongside the frontend. A screen may appear to work locally, but authentication, generated configuration files, permissions, and cloud resources still need to be verified in the deployed environment.

If I were to approach the project again, I would prioritise end-to-end testing with separate household, collector, and administrator accounts much earlier. I would also involve a small group of households and collectors to gather feedback on how they enter locations, describe waste quantities, manage availability, and understand collection confirmations.

There is also room to improve the matching process as the application develops. Real-world waste collection involves practical considerations that may not be fully captured by the initial matching criteria. Feedback from local collectors and households would help make the system more useful and realistic.

## Running cost

## Running cost

As of 17 December 2026, the AWS Cost Explorer view for the application in the Europe (Ireland) region (`eu-west-1`) showed a month-to-date cost of **$0.00** when displayed to two decimal places. The listed AWS AppSync, AWS Lambda, Amazon DynamoDB, Amazon CloudWatch, and AWS Amplify cost entries also showed $0.00 or -$0.00.

This figure represents the costs recorded for the selected period as of the date of review. It should not be interpreted as a guarantee that the application will remain free to operate. Actual costs may change depending on usage, storage, build activity, and backend requests. Billing information may also take time to reflect newly incurred usage.

## Conclusion

WasteConnect demonstrates how AWS Amplify and other AWS services can be used to build a cloud-supported application that addresses a practical community challenge.

By connecting households with independent waste collectors through a structured request-and-matching workflow, the project aims to make waste collection services easier to discover and organise in Greater Accra.

The development process has also provided valuable experience in building full-stack applications, implementing role-based access, designing backend workflows, and working with cloud infrastructure.

Although WasteConnect is a starting point, it represents an opportunity to explore how technology can support local service providers while helping communities manage everyday challenges more effectively.

## Project links

- **Live application:** [https://main.d28uvwb1b1tuqr.amplifyapp.com/](https://main.d28uvwb1b1tuqr.amplifyapp.com/)
- **GitHub repository:** [https://github.com/Im1Lee/greater-accra-waste-collection](https://github.com/Im1Lee/greater-accra-waste-collection)
- **Demonstration video:** [https://youtu.be/uV0oeMVtQuU](https://youtu.be/uV0oeMVtQuU)

**Category:** Social Good (`#social-good`)
