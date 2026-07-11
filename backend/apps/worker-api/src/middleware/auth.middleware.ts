import { createMiddleware } from 'hono/factory';
import type { CustomVariables, Env } from '../types/env.types';
import { UnauthorizedError } from '../types/errors.types';

/**
 * Authentication middleware. Extracts a Bearer JWT, verifies it using Cloudflare's
 * Web Crypto-backed signature verification, checks standard claims, and sets the principal.
 * Bypasses liveness and readiness check paths automatically.
 */
export const authMiddleware = createMiddleware<{ Bindings: Env; Variables: CustomVariables }>(
  async (c, next) => {
    const path = c.req.path;

    // 1. Bypass auth for public monitoring endpoints
    const isPublic =
      path === '/' ||
      path === '/health' ||
      path === '/ready' ||
      path === '/version' ||
      path.startsWith('/health/') ||
      path.startsWith('/ready/');

    if (isPublic) {
      return await next();
    }

    // 2. Extract authorization header
    const authHeader = c.req.header('Authorization');
    if (!authHeader) {
      throw new UnauthorizedError('Authorization header is missing.', 'AUTH_TOKEN_MISSING');
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      throw new UnauthorizedError(
        'Invalid authorization header format. Use "Bearer <token>".',
        'AUTH_SCHEME_INVALID',
      );
    }

    const token = parts[1];

    try {
      // 3. Verify JWT using Hono's native, worker-compatible JWT engine
      const { verify } = await import('hono/jwt');
      const payload = await verify(token, c.env.JWT_SECRET, 'HS256');

      if (!payload || !payload.sub || typeof payload.sub !== 'string') {
        throw new UnauthorizedError(
          'Token payload contains no valid user subject.',
          'AUTH_TOKEN_INVALID',
        );
      }

      // 4. Inject principal context for downstream route handlers & authorization checks
      c.set('principal', {
        userId: payload.sub,
        roles: (payload.roles as string[]) || [],
        permissions: (payload.permissions as string[]) || [],
      });
    } catch (err) {
      const error = err as Error;
      if (error.name === 'JwtTokenExpired' || error.message?.includes('expired')) {
        throw new UnauthorizedError('Authentication token has expired.', 'AUTH_TOKEN_EXPIRED');
      }
      throw new UnauthorizedError(
        'Authentication token verification failed.',
        'AUTH_TOKEN_INVALID',
      );
    }

    await next();
  },
);
