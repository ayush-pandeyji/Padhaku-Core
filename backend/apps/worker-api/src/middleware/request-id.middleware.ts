import { createMiddleware } from 'hono/factory';
import type { CustomVariables, Env } from '../types/env.types';

/**
 * Middleware that ensures every request has a unique trace/request ID.
 * Reuses incoming client/gateway X-Request-ID or X-Correlation-ID header,
 * or generates a secure random UUID.
 * The ID is added to Hono's context variables and set in the response headers.
 */
export const requestIdMiddleware = createMiddleware<{ Bindings: Env; Variables: CustomVariables }>(
  async (c, next) => {
    const incomingId = c.req.header('X-Request-ID') || c.req.header('X-Correlation-ID');

    // Basic regex check to prevent header injection attacks (limit to alphanumeric, dashes, and underscores)
    const requestId =
      incomingId && /^[a-zA-Z0-9_\-]{8,64}$/.test(incomingId) ? incomingId : crypto.randomUUID();

    // Attach to context variables
    c.set('requestId', requestId);

    // Set in response header for tracing correlation
    c.header('X-Request-ID', requestId);

    await next();
  },
);
