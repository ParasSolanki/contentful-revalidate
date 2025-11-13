import { createRoute, z } from "@hono/zod-openapi";
import type { App } from "../factory.js";
import { mapInspirationContentEntryToAlgoliaPayload } from "../utils/mapper.js";
import {
  CONTENTFUL_CONTENT_TYPES,
  CONTENTFUL_LOCALE_EN_AU,
} from "../common/constants.js";
import {
  badRequestErrorResponse,
  internalServerErrorResponse,
  tooManyRequestsErrorResponse,
  forbiddenErrorResponse,
  notFoundErrorResponse,
  requestTimeoutErrorResponse,
  unauthorizedErrorResponse,
} from "../common/response.js";
import PQueue from "p-queue";

const route = createRoute({
  method: "get",
  path: "/revalidate/inspiration",
  tags: ["Revalidate"],
  responses: {
    200: {
      description: "Inspiration entries revalidated successfully",

      content: {
        "application/json": {
          schema: z.object({
            ok: z.literal(true),
            code: z.literal("OK").openapi({
              description: "The success code related to the status code.",
            }),
          }),
        },
      },
    },
    ...badRequestErrorResponse,
    ...unauthorizedErrorResponse,
    ...internalServerErrorResponse,
    ...tooManyRequestsErrorResponse,
    ...forbiddenErrorResponse,
    ...notFoundErrorResponse,
    ...requestTimeoutErrorResponse,
  },
});

export function registerRevalidateInspirationRoute(app: App) {
  return app.openapi(route, async (c) => {
    const contentful = c.get("contentful");
    const logger = c.get("logger");
    const algolia = c.get("algolia");

    const inspirationEntries: any[] = [];
    const limit = 10;
    let skip = 0;
    let total = 0;

    do {
      try {
        const entries = await contentful.getEntries({
          limit,
          skip,
          order: ["-sys.updatedAt"],
          locale: CONTENTFUL_LOCALE_EN_AU,
          content_type: CONTENTFUL_CONTENT_TYPES.INSPIRATION,
        });

        skip += limit;
        // total = entries.total;
        total = 10;
        inspirationEntries.push(...entries.items);
      } catch (error) {
        logger.error("Error getting inspiration entries", { error });
        return c.json(
          {
            ok: false,
            message: "Internal server error",
            code: "INTERNAL_SERVER_ERROR" as const,
          },
          500
        );
      }
    } while (skip < total);

    const publishedInspirationEntries = inspirationEntries
      .filter((entry) => entry.sys.publishedVersion !== undefined)
      .map(mapInspirationContentEntryToAlgoliaPayload);

    const queue = new PQueue({
      concurrency: 2,
      autoStart: false,
    });

    const success = new Set<string>();
    const failed = new Set<string>();

    queue.on("error", (error) => {
      queue.pause();
      logger.error("Error updating Algolia index", { error });
      return c.json(
        {
          ok: false,
          message: "Internal server error",
          code: "INTERNAL_SERVER_ERROR" as const,
          success: Array.from(success),
          failed: Array.from(failed),
        },
        500
      );
    });

    for (const entry of publishedInspirationEntries) {
      queue
        .add(
          async () => {
            await algolia.partialUpdateObject({
              indexName: c.env.ALGOLIA_INSPIRATION_INDEX,
              objectID: entry.entityId,
              attributesToUpdate: {
                shortDescription: undefined,
              },
            });
          },
          { id: entry.entityId }
        )
        .then(() => {
          success.add(entry.entityId);
        })
        .catch(() => {
          failed.add(entry.entityId);
        });
    }

    queue.start();

    await queue.onEmpty();

    return c.json(
      {
        ok: true,
        code: "OK" as const,
        success: Array.from(success),
        failed: Array.from(failed),
      },
      200
    );
  });
}
