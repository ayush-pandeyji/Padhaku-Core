import { sign, verify } from 'hono/jwt';
import type { AuthTokens, JwtTokenClaims, UserWithPermissions } from '../types/auth.types';

export class JwtAuthService {
  private static readonly ACCESS_TOKEN_EXPIRY_SECONDS = 15 * 60; // 15 Minutes
  private static readonly REFRESH_TOKEN_EXPIRY_SECONDS = 30 * 24 * 60 * 60; // 30 Days

  constructor(private readonly secret: string) {}

  /**
   * Generates both Access and Refresh Tokens for an authenticated user context.
   */
  public async generateAuthTokens(
    user: UserWithPermissions,
    sessionId: string,
  ): Promise<{ tokens: AuthTokens; refreshTokenPlain: string }> {
    const now = Math.floor(Date.now() / 1000);

    const accessPayload: JwtTokenClaims = {
      sub: user.id,
      email: user.email,
      roles: user.roles,
      permissions: user.permissions,
      sessionId,
      type: 'access',
      iat: now,
      exp: now + JwtAuthService.ACCESS_TOKEN_EXPIRY_SECONDS,
    };

    const accessToken = await sign(accessPayload, this.secret, 'HS256');

    // Generate Refresh Token payload
    const refreshPayload = {
      sub: user.id,
      sessionId,
      type: 'refresh',
      iat: now,
      exp: now + JwtAuthService.REFRESH_TOKEN_EXPIRY_SECONDS,
    };

    const refreshToken = await sign(refreshPayload, this.secret, 'HS256');

    return {
      tokens: {
        accessToken,
        refreshToken,
        tokenType: 'Bearer',
        expiresInSeconds: JwtAuthService.ACCESS_TOKEN_EXPIRY_SECONDS,
      },
      refreshTokenPlain: refreshToken,
    };
  }

  /**
   * Verifies and decodes a raw JWT access or refresh token string.
   */
  public async verifyToken(token: string): Promise<JwtTokenClaims> {
    try {
      const payload = await verify(token, this.secret, 'HS256');
      return payload as unknown as JwtTokenClaims;
    } catch (err) {
      const error = err as Error;
      throw new Error(`Token verification failed: ${error.message}`);
    }
  }
}
