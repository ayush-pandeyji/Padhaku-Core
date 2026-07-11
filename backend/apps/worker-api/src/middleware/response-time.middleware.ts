import { createMiddleware } from 'hono/factory';
import type { CustomVariables, Env } from '../types/env.types';

/**
 * Middleware that calculates the total execution duration of a request
 * and appends it to the response headers via the X-Response-Time header.
 */
export const responseTimeMiddleware = createMiddleware<{
  Bindings: Env;
  Variables: CustomVariables;
}>(async (c, next) => {
  const startTime = performance.now();

  await next();

  const endTime = performance.now();
  const durationMs = Math.round(endTime - startTime);

  c.header('X-Response-Time', `${durationMs}ms`);
});
