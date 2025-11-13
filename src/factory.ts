import winston from "winston";
import { OpenAPIHono } from "@hono/zod-openapi";
import { createFactory } from "./pkg/factory.js";
import { createClient } from "contentful";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";
import { csrf } from "hono/csrf";
import { timing } from "hono/timing";
import type { Env } from "./env.js";
import { algoliasearch } from "algoliasearch";

function createLogger(opts: {
  requestId: string;
  environment: string;
  defaultFields: Record<string, any>;
}) {
  return winston.createLogger({
    level: "info",
    format: winston.format.combine(
      winston.format.colorize(),
      winston.format.simple()
    ),
    defaultMeta: {
      requestId: opts.requestId,
      environment: opts.environment,
      ...opts.defaultFields,
    },
    transports: [new winston.transports.Console()],
  });
}

type Bindings = Env & {};
type Variables = {
  requestId: string;
  logger: ReturnType<typeof createLogger>;
  contentful: ReturnType<typeof createClient>;
  algolia: ReturnType<typeof algoliasearch>;
};

type AppEnv = { Bindings: Bindings; Variables: Variables };

const factory = createFactory<AppEnv>();

const init = factory.createMiddleware(async (c, next) => {
  const start = performance.now();
  const pathname = new URL(c.req.url).pathname;
  const message = `${c.req.method} ${pathname}`;

  const requestId = crypto.randomUUID();

  const logger = createLogger({
    requestId,
    environment: c.env.NODE_ENV,
    defaultFields: {},
  });

  c.set("logger", logger);
  c.set("requestId", requestId);
  c.header("X-Request-Id", requestId);

  await next();

  const status = (c.res.status / 100) | 0;
  const executionDuration = performance.now() - start;

  if (status >= 4) {
    logger.error(message, { executionDuration, statusCode: c.res.status });
  } else {
    logger.info(message, { executionDuration, statusCode: c.res.status });
  }
});

const bearerAuth = factory.createMiddleware(async (c, next) => {
  const authorization = c.req.header("Authorization");
  if (!authorization) {
    return c.json({ message: "Unauthorized" }, 401);
  }
  const token = authorization.split(" ")[1];
  if (!token) {
    return c.json(
      { ok: false, message: "Unauthorized", code: "UNAUTHORIZED" as const },
      401
    );
  }
  if (token !== c.env.BEARER_TOKEN) {
    return c.json(
      { ok: false, message: "Unauthorized", code: "UNAUTHORIZED" as const },
      401
    );
  }
  await next();
});

const contentful = factory.createMiddleware(async (c, next) => {
  const logger = c.get("logger");

  const client = createClient({
    space: c.env.CONTENTFUL_SPACE_ID,
    accessToken: c.env.CONTENTFUL_TOKEN,
    environment: c.env.CONTENTFUL_ENVIRONMENT,
    requestLogger: (request) => {
      if (request instanceof Error) {
        logger.error(request.message, { request });
      } else {
        const method = request.method;
        const url = request.url;
        logger.info(`${method ? method.toUpperCase() : "UNKNOWN"} ${url}`, {
          params: request.params,
          headers: request.headers,
        });
      }
    },
    responseLogger: (response) => {
      if (response instanceof Error) {
        logger.error(response.message, { response });
      } else {
        const method = response.config.method;
        const url = response.config.url;
        logger.info(`${method ? method.toUpperCase() : "UNKNOWN"} ${url}`, {
          status: response.status,
          statusText: response.statusText,
          headers: response.headers,
        });
      }
    },
  });
  c.set("contentful", client);

  await next();
});

const algolia = factory.createMiddleware(async (c, next) => {
  const logger = c.get("logger");
  const client = algoliasearch(
    c.env.ALGOLIA_APPLICATION_ID,
    c.env.ALGOLIA_API_KEY,
    {
      logger: {
        debug: async (message: string, args?: any | undefined) => {
          logger.debug(message, args);
        },
        info: async (message: string, args?: any | undefined) => {
          logger.info(message, args);
        },
        error: async (message: string, args?: any | undefined) => {
          logger.error(message, args);
        },
      },
    }
  );

  c.set("algolia", client);

  await next();
});

export function createApp() {
  const app = factory.createApp({
    fn: () => {
      return new OpenAPIHono<AppEnv>({
        defaultHook: (result, c) => {
          if (result.success) {
            return;
          }
          return c.json(
            {
              ok: false,
              message: "Bad request",
              code: "BAD_REQUEST" as const,
              errors: result.error.flatten().fieldErrors,
            },
            400
          );
        },
      });
    },
  });

  app.onError((err, c) => {
    console.error(err);
    return c.json(
      {
        ok: false,
        message: "Internal server error",
        code: "INTERNAL_SERVER_ERROR" as const,
      },
      500
    );
  });

  app.use(init);
  app.use(bearerAuth);
  app.use(contentful);
  app.use(algolia);

  app.use("*", csrf());
  app.use("*", secureHeaders());
  app.use("*", timing());
  app.use(
    "*",
    cors({
      origin: (_origin, c) => c.env.ALLOWED_ORIGIN,
      allowMethods: ["GET", "POST", "HEAD", "OPTIONS"],
    })
  );

  return app;
}

export type App = ReturnType<typeof createApp>;
