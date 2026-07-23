import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { safeJsonParser } from '../../../src/middleware/parser.middleware';
import { globalErrorHandler } from '../../../src/middleware/error.middleware';
import type { CustomVariables } from '../../../src/types/env.types';

describe('Safe JSON Parser Middleware', () => {
  it('should parse valid JSON bodies and set them on context variables', async () => {
    const app = new Hono<{ Variables: CustomVariables }>();
    app.use('*', safeJsonParser);
    app.post('/test', (c) => {
      const body = c.get('body');
      return c.json({ received: body });
    });

    const res = await app.request('/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Padhaku' }),
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toEqual({ received: { name: 'Padhaku' } });
  });

  it('should fall back to empty object for empty bodies', async () => {
    const app = new Hono<{ Variables: CustomVariables }>();
    app.use('*', safeJsonParser);
    app.post('/test', (c) => {
      const body = c.get('body');
      return c.json({ received: body });
    });

    const res = await app.request('/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '',
    });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toEqual({ received: {} });
  });

  it('should handle and fail on malformed JSON bodies', async () => {
    const app = new Hono<{ Variables: CustomVariables }>();
    app.onError(globalErrorHandler);
    app.use('*', safeJsonParser);
    app.post('/test', (c) => c.text('OK'));

    const res = await app.request('/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{ invalid-json }',
    });

    expect(res.status).toBe(400);
    const data = (await res.json()) as { error: { code: string; message: string } };
    expect(data.error.code).toBe('MALFORMED_JSON_BODY');
  });
});
