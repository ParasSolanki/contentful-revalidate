# contentful-revalidate

## Installation

Install Dependencies.

```bash
  pnpm install
```

## Run Locally

Start the dev server

```bash
  pnpm dev
```

## Environment Variables

To run this project, you will need to add the following environment variables to your .env file.

| Name                      | Description                                                |
| ------------------------- | ---------------------------------------------------------- |
| NODE_ENV                  | "development" or "production"                              |
| PORT                      | Port number                                                |
| BASE_URL                  | The URL of your application.                               |
| ALLOWED_ORIGIN            | Allowed origins                                            |
| BEARER_TOKEN              | A secret key that is used to verify authentication tokens. |
| CONTENTFUL_ENVIRONMENT    | Contentful environment                                     |
| CONTENTFUL_SPACE_ID       | Contentful space id                                        |
| CONTENTFUL_TOKEN          | "development", "staging", "preview" or "production"        |
| ALGOLIA_INSPIRATION_INDEX | Algolia index name                                         |
| ALGOLIA_APPLICATION_ID    | Algolia application id                                     |
| ALGOLIA_API_KEY           | Algolia api key                                            |
