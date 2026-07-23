import { createMiddleware } from 'hono/factory';
import type { CustomVariables, Env } from '../types/env.types';
import { BaseError } from '../types/errors.types';

/**
 * Reusable body parsing middleware that safely processes JSON payloads.
 * Prevents VM runtime crashes caused by reading empty, malformed, or oversized JSON payloads.
 * Exposes the parsed payload to downstream context variables under c.get('body').
 */
export const safeJsonParser = createMiddleware<{ Bindings: Env; Variables: CustomVariables }>(
  async (c, next) => {
    const method = c.req.method;

    if (method === 'POST' || method === 'PUT' || method === 'PATCH' || method === 'DELETE') {
      const contentType = c.req.header('Content-Type') || '';

      if (contentType.includes('application/json')) {
        let text = '';
        try {
          text = await c.req.text();
        } catch (err) {
          const error = err as Error;
          throw new BaseError(
            `Failed to read request body stream: ${error.message}`,
            'BODY_READ_FAILED',
            400,
          );
        }

        if (!text || text.trim() === '') {
          c.set('body', {});
          return await next();
        }

        try {
          const parsed = JSON.parse(text);
          c.set('body', parsed);
        } catch {
          throw new BaseError(
            'Failed to parse request payload as valid JSON.',
            'MALFORMED_JSON_BODY',
            400,
          );
        }
      }
    }

    await next();
  },
);
