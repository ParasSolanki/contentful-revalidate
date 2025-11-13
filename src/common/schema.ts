import { z } from "@hono/zod-openapi";

const errorSchema = z.object({
  ok: z.literal(false),
  message: z.string().openapi({
    description: "A human readable message describing the issue.",
  }),
});

export const successSchema = z.object({
  ok: z.literal(true),
  code: z.literal("OK").openapi({
    description: "The success code related to the status code.",
  }),
});

// 400
export const badRequestErrorSchema = errorSchema
  .extend({
    code: z.literal("BAD_REQUEST").openapi({
      description: "The error code related to the status code.",
    }),
    errors: z
      .record(
        z.union([z.string(), z.number(), z.symbol()]),
        z.string().array().optional()
      )
      .optional()
      .openapi({
        description: "The map of errors",
      }),
  })
  .openapi("ErrBadRequest​");

// 401
export const unauthorizedErrorSchema = errorSchema
  .extend({
    code: z.literal("UNAUTHORIZED").openapi({
      description: "The error code related to the status code.",
    }),
  })
  .openapi("ErrUnauthorized");

// 403
export const forbiddenErrorSchema = errorSchema
  .extend({
    code: z.literal("FORBIDDEN").openapi({
      description: "The error code related to the status code.",
    }),
  })
  .openapi("ErrForbidden");

// 404
export const notFoundErrorSchema = errorSchema
  .extend({
    code: z.literal("NOT_FOUND").openapi({
      description: "The error code related to the status code.",
    }),
  })
  .openapi("ErrNotFound");

// 408
export const requestTimeoutErrorSchema = errorSchema
  .extend({
    code: z.literal("REQUEST_TIMEOUT").openapi({
      description: "The error code related to the status code.",
    }),
  })
  .openapi("ErrRequestTimeout​");

// 409
export const conflictErrorSchema = errorSchema
  .extend({
    code: z.literal("CONFLICT").openapi({
      description: "The error code related to the status code.",
    }),
  })
  .openapi("ErrConflict");

// 429
export const tooManyRequestsErrorSchema = errorSchema
  .extend({
    code: z.literal("TOO_MANY_REQUESTS").openapi({
      description: "The error code related to the status code.",
    }),
  })
  .openapi("ErrTooManyRequest​");

// 500
export const internalServerErrorSchema = errorSchema
  .extend({
    code: z.literal("INTERNAL_SERVER_ERROR").openapi({
      description: "The error code related to the status code.",
    }),
  })
  .openapi("ErrInternalServerError");
