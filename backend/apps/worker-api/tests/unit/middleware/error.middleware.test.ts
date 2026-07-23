import { Hono } from 'hono';
import { HTTPException } from 'hono/http-exception';
import { describe, expect, it } from 'vitest';
import { globalErrorHandler } from '../../../src/middleware/error.middleware';
import { BaseError, ValidationError } from '../../../src/types/errors.types';

describe('Global Error Handler Middleware', () => {
  it('should map custom BaseError instances to matching response structure', async () => {
    const app = new Hono();
    app.onError(globalErrorHandler);
    app.get('/error', () => {
      throw new BaseError('Custom base error', 'CUSTOM_CODE', 400);
    });

    const res = await app.request('/error');
    expect(res.status).toBe(400);

    const body = (await res.json()) as {
      error: { code: string; message: string; traceId: string };
    };
    expect(body.error.code).toBe('CUSTOM_CODE');
    expect(body.error.message).toBe('Custom base error');
    expect(body.error.traceId).toBeDefined();
  });

  it('should map ValidationError structures and carry detailed fields list', async () => {
    const app = new Hono();
    app.onError(globalErrorHandler);
    app.get('/validation', () => {
      throw new ValidationError('Validation failed', [
        { field: 'email', message: 'Email address must contain @ symbol.' },
      ]);
    });

    const res = await app.request('/validation');
    expect(res.status).toBe(422);

    const body = (await res.json()) as {
      error: {
        code: string;
        message: string;
        errors: Array<{ field: string; message: string }>;
      };
    };
    expect(body.error.code).toBe('VALIDATION_ERROR');
    expect(body.error.errors).toEqual([
      { field: 'email', message: 'Email address must contain @ symbol.' },
    ]);
  });

  it('should format built-in Hono HTTPExceptions cleanly', async () => {
    const app = new Hono();
    app.onError(globalErrorHandler);
    app.get('/http-exception', () => {
      throw new HTTPException(401, { message: 'Invalid credentials' });
    });

    const res = await app.request('/http-exception');
    expect(res.status).toBe(401);

    const body = (await res.json()) as { error: { code: string; message: string } };
    expect(body.error.code).toBe('HTTP_ERR_401');
    expect(body.error.message).toBe('Invalid credentials');
  });

  it('should fall back to standard 500 status on unexpected exceptions', async () => {
    const app = new Hono();
    app.onError(globalErrorHandler);
    app.get('/unhandled', () => {
      throw new Error('Something exploded deep in the stack');
    });

    const res = await app.request('/unhandled');
    expect(res.status).toBe(500);

    const body = (await res.json()) as { error: { code: string; message: string } };
    expect(body.error.code).toBe('INTERNAL_SERVER_ERROR');
    expect(body.error.message).toBe('An unexpected error occurred. Please contact support.');
  });
});
