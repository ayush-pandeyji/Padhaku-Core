import { createMiddleware } from 'hono/factory';
import type { CustomVariables, Env } from '../types/env.types';

/**
 * Middleware that ensures every request has a unique trace/request ID.
 * The ID is added to Hono's context variables and set in the response headers.
 */
export const requestIdMiddleware = createMiddleware<{ Bindings: Env; Variables: CustomVariables }>(
  async (c, next) => {
    // Generate UUID using standard Web Crypto API
    const requestId = crypto.randomUUID();

    // Attach to context variables
    c.set('requestId', requestId);

    // Set in response header
    c.header('X-Request-ID', requestId);

    await next();
  },
);
