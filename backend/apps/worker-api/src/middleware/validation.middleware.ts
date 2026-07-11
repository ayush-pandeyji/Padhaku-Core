import { createMiddleware } from 'hono/factory';
import type { ZodError, ZodSchema } from 'zod';
import type { CustomVariables, Env } from '../types/env.types';
import { ValidationError, type ValidationErrorField } from '../types/errors.types';

interface ValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  param?: ZodSchema;
}

/**
 * Zod Validation Middleware factory.
 * Validates the request body, query parameters, and route parameters against Zod schemas.
 * Throws a ValidationError with structured field errors on failure.
 */
export const validate = (schemas: ValidationSchemas) => {
  return createMiddleware<{ Bindings: Env; Variables: CustomVariables }>(async (c, next) => {
    const errors: ValidationErrorField[] = [];

    // 1. Parse and Validate Request Body (JSON)
    if (schemas.body) {
      const contentType = c.req.header('Content-Type') || '';

      // Only validate content type if method expects a body
      if (c.req.method !== 'GET' && c.req.method !== 'HEAD') {
        if (!contentType.includes('application/json')) {
          return c.json(
            {
              error: {
                code: 'VALIDATION_CONTENT_TYPE',
                message: 'Content-Type must be application/json',
                traceId: c.get('requestId') || 'unknown',
              },
            },
            415,
          );
        }
      }

      let body: unknown;
      try {
        body = await c.req.json();
      } catch (err) {
        const error = err as Error;
        return c.json(
          {
            error: {
              code: 'VALIDATION_JSON_PARSE_ERROR',
              message: `Invalid JSON request body: ${error.message || 'malformed JSON'}`,
              traceId: c.get('requestId') || 'unknown',
            },
          },
          400,
        );
      }

      const parsed = schemas.body.safeParse(body);
      if (!parsed.success) {
        errors.push(...mapZodErrors(parsed.error, 'body'));
      } else {
        // Attach parsed body to custom context variable
        c.set('body', parsed.data);
      }
    }

    // 2. Parse and Validate Query Parameters
    if (schemas.query) {
      const query = c.req.query();
      const parsed = schemas.query.safeParse(query);
      if (!parsed.success) {
        errors.push(...mapZodErrors(parsed.error, 'query'));
      } else {
        c.set('query', parsed.data);
      }
    }

    // 3. Parse and Validate Path / Route Parameters
    if (schemas.param) {
      const params = c.req.param();
      const parsed = schemas.param.safeParse(params);
      if (!parsed.success) {
        errors.push(...mapZodErrors(parsed.error, 'param'));
      } else {
        c.set('param', parsed.data);
      }
    }

    // 4. Reject request if any validation rule was violated
    if (errors.length > 0) {
      throw new ValidationError(
        'Request body or parameters validation failed',
        errors,
        'VALIDATION_FAILED',
      );
    }

    await next();
  });
};

/**
 * Translates ZodError issues into a simple field-error array.
 */
function mapZodErrors(
  error: ZodError,
  location: 'body' | 'query' | 'param',
): ValidationErrorField[] {
  return error.issues.map((issue) => {
    const fieldPath = issue.path.join('.');
    return {
      field: fieldPath ? `${location}.${fieldPath}` : location,
      message: issue.message,
    };
  });
}
