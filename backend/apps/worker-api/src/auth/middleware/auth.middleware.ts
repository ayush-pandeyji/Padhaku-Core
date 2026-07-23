import { createMiddleware } from 'hono/factory';
import type { CustomVariables, Env } from '../../types/env.types';
import { AuthenticationError } from '../../types/errors.types';
import { ApiKeyService } from '../api-keys/api-key.service';
import { JwtAuthService } from '../jwt/jwt.service';
import { ApiKeyRepository } from '../repositories/api-key.repository';
import { SessionRepository } from '../repositories/session.repository';
import { UserRepository } from '../repositories/user.repository';
import { AuthService } from '../services/auth.service';

/**
 * Authentication Middleware.
 * Extracts Bearer tokens from the Authorization header (supports both JWT access tokens and API keys).
 * Validates cryptographic signatures/hashes and injects principal context into downstream handlers.
 */
export const authGuard = createMiddleware<{ Bindings: Env; Variables: CustomVariables }>(
  async (c, next) => {
    const path = c.req.path;

    // Public endpoints bypass authentication
    if (
      path === '/' ||
      path === '/health' ||
      path === '/ready' ||
      path === '/version' ||
      path === '/v1/auth/register' ||
      path === '/v1/auth/login' ||
      path === '/v1/auth/refresh' ||
      path === '/api/v1/auth/register' ||
      path === '/api/v1/auth/login' ||
      path === '/api/v1/auth/refresh'
    ) {
      return await next();
    }

    const authHeader = c.req.header('Authorization');
    if (!authHeader) {
      throw new AuthenticationError('Authorization header is missing.', 'AUTH_HEADER_MISSING', 401);
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
      throw new AuthenticationError(
        'Invalid authorization scheme. Use "Bearer <token>".',
        'AUTH_SCHEME_INVALID',
        401,
      );
    }

    const token = parts[1];
    const apiKeyService = new ApiKeyService();

    if (apiKeyService.isApiKeyFormat(token)) {
      // Authenticate as API Key
      const userRepo = new UserRepository(c.env.DB);
      const sessionRepo = new SessionRepository(c.env.DB);
      const apiKeyRepo = new ApiKeyRepository(c.env.DB);
      const jwtService = new JwtAuthService(c.env.JWT_SECRET);
      const authService = new AuthService(userRepo, sessionRepo, apiKeyRepo, jwtService);

      const { user, apiKey } = await authService.authenticateApiKey(token);

      c.set('principal', {
        userId: user.id,
        email: user.email,
        roles: user.roles,
        permissions: user.permissions,
        apiKeyId: apiKey.id,
      });

      return await next();
    }

    // Authenticate as JWT
    try {
      const jwtService = new JwtAuthService(c.env.JWT_SECRET);
      const claims = await jwtService.verifyToken(token);

      if (claims.type !== 'access') {
        throw new AuthenticationError(
          'Invalid token scope. Access token required.',
          'TOKEN_SCOPE_INVALID',
          401,
        );
      }

      c.set('principal', {
        userId: claims.sub,
        email: claims.email,
        roles: claims.roles || [],
        permissions: claims.permissions || [],
        sessionId: claims.sessionId,
      });
    } catch (err) {
      const error = err as Error;
      if (error.message?.includes('expired')) {
        throw new AuthenticationError(
          'Authentication token has expired.',
          'AUTH_TOKEN_EXPIRED',
          401,
        );
      }
      throw new AuthenticationError(
        `Authentication failed: ${error.message}`,
        'AUTH_TOKEN_INVALID',
        401,
      );
    }

    await next();
  },
);
