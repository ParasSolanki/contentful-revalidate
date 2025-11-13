import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
  clientPrefix: "PUBLIC_",

  client: {},

  server: {
    PORT: z.coerce.number().default(3000),
    BEARER_TOKEN: z
      .string({ error: "BEARER_TOKEN is required" })
      .min(1, "BEARER_TOKEN is required"),
    BASE_URL: z
      .string({ error: "BASE_URL is required" })
      .min(1, "BASE_URL is required")
      .url(),
    ALLOWED_ORIGIN: z
      .string({ error: "ALLOWED_ORIGIN is required" })
      .min(1, "ALLOWED_ORIGIN is required"),
    NODE_ENV: z.enum(["development", "production"], {
      message: "NODE_ENV is required",
    }),

    CONTENTFUL_SPACE_ID: z
      .string({ error: "CONTENTFUL_SPACE_ID is required" })
      .min(1, "CONTENTFUL_SPACE_ID is required"),
    CONTENTFUL_TOKEN: z
      .string({ error: "CONTENTFUL_TOKEN is required" })
      .min(1, "CONTENTFUL_TOKEN is required"),
    CONTENTFUL_ENVIRONMENT: z.enum(["development", "production", "staging"], {
      message: "CONTENTFUL_ENVIRONMENT is required",
    }),

    ALGOLIA_INSPIRATION_INDEX: z
      .string({ error: "ALGOLIA_INSPIRATION_INDEX is required" })
      .min(1, "ALGOLIA_INSPIRATION_INDEX is required"),
    ALGOLIA_APPLICATION_ID: z
      .string({ error: "ALGOLIA_APPLICATION_ID is required" })
      .min(1, "ALGOLIA_APPLICATION_ID is required"),
    ALGOLIA_API_KEY: z
      .string({ error: "ALGOLIA_API_KEY is required" })
      .min(1, "ALGOLIA_API_KEY is required"),
  },

  runtimeEnv: {
    PORT: process.env.PORT,
    NODE_ENV: process.env.NODE_ENV,
    BASE_URL: process.env.BASE_URL,
    BEARER_TOKEN: process.env.BEARER_TOKEN,
    ALLOWED_ORIGIN: process.env.ALLOWED_ORIGIN,
    CONTENTFUL_SPACE_ID: process.env.CONTENTFUL_SPACE_ID,
    CONTENTFUL_TOKEN: process.env.CONTENTFUL_TOKEN,
    CONTENTFUL_ENVIRONMENT: process.env.CONTENTFUL_ENVIRONMENT,
    ALGOLIA_INSPIRATION_INDEX: process.env.ALGOLIA_INSPIRATION_INDEX,
    ALGOLIA_APPLICATION_ID: process.env.ALGOLIA_APPLICATION_ID,
    ALGOLIA_API_KEY: process.env.ALGOLIA_API_KEY,
  },
});

export type Env = typeof env;
