import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { requestIdMiddleware } from '../../../src/middleware/request-id.middleware';
import type { CustomVariables } from '../../../src/types/env.types';

describe('RequestId Middleware', () => {
  it('should generate and attach X-Request-ID to context and response headers', async () => {
    const app = new Hono<{ Variables: CustomVariables }>();
    app.use('*', requestIdMiddleware);
    app.get('/test', (c) => {
      const requestId = c.get('requestId');
      return c.text(`ID: ${requestId}`);
    });

    const res = await app.request('/test');
    expect(res.status).toBe(200);

    const headerId = res.headers.get('X-Request-ID');
    expect(headerId).not.toBeNull();
    // Validate UUID format
    expect(headerId).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i);

    const body = await res.text();
    expect(body).toBe(`ID: ${headerId}`);
  });
});
