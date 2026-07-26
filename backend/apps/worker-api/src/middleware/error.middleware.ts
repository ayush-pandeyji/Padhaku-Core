import type { Context, ErrorHandler } from 'hono';
import { HTTPException } from 'hono/http-exception';
import type { StatusCode } from 'hono/utils/http-status';
import { Logger } from '../lib/logger/logger.service';
import type { CustomVariables, Env } from '../types/env.types';
import {
  BaseError,
  ConfigurationError,
  RateLimitError,
  ValidationError,
} from '../types/errors.types';

import type { ContentfulStatusCode } from 'hono/utils/http-status';

/**
 * Global Hono error handler. Catches all synchronous and asynchronous errors escaping
 * from handlers, services, and middlewares. Maps internal exceptions to clean JSON envelopes.
 */
export const globalErrorHandler: ErrorHandler = async (err, c) => {
  const traceId = (c.get('requestId') as string) || 'unknown';
  let statusCode = 500;
  let code = 'INTERNAL_SERVER_ERROR';
  let message = 'An unexpected error occurred. Please contact support.';
  let fieldErrors: unknown[] | undefined;

  // 1. Log the full stack trace internally with request correlation
  try {
    const logger = c.get('logger') || Logger.child({ traceId });
    logger.error(`Exception caught: ${err.message}`, {
      type: 'unhandled_exception',
      error: {
        name: err.name,
        message: err.message,
        stack: err.stack,
      },
    });
  } catch (_logError) {
    // Fail-safe
  }

  // 2. Classify and map errors
  if (err instanceof BaseError) {
    statusCode = err.statusCode;
    code = err.code;

    if (err instanceof ConfigurationError) {
      // Surface the exact configuration error to the response body.
      // These are operator-facing failures (missing secrets/bindings), not
      // client errors — exposing the message helps operators diagnose production issues.
      message = err.message;
    } else if (err instanceof ValidationError) {
      message = err.message;
      fieldErrors = err.errors;
    } else {
      message = err.message;
    }
  } else if (err instanceof HTTPException) {
    // Map Hono-native HTTP exceptions (e.g. from built-in middlewares)
    statusCode = err.status;
    code = `HTTP_ERR_${statusCode}`;
    message = err.message;
  }

  // 3. Construct standardised response envelope
  const errorEnvelope: {
    error: {
      code: string;
      message: string;
      traceId: string;
      errors?: unknown[];
    };
  } = {
    error: {
      code,
      message,
      traceId,
    },
  };

  if (fieldErrors && fieldErrors.length > 0) {
    errorEnvelope.error.errors = fieldErrors;
  }

  // 4. Set special status headers (e.g. Retry-After for rate limiting)
  if (statusCode === 429 && err instanceof RateLimitError) {
    c.header('Retry-After', String(err.retryAfterSeconds));
  }

  return c.json(errorEnvelope, statusCode as ContentfulStatusCode);
};

/**
 * Global 404 handler for unmatched routes.
 */
export const notFoundHandler = (c: Context) => {
  const traceId = (c.get('requestId') as string) || 'unknown';
  const logger = c.get('logger') || Logger.child({ traceId });

  logger.warn(`Route not found: ${c.req.method} ${c.req.path}`);

  return c.json(
    {
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: `Route not found: ${c.req.method} ${c.req.path}`,
        traceId,
      },
    },
    404,
  );
};
