import { describe, expect, it } from 'vitest';
import { JwtAuthService } from '../../../src/auth/jwt/jwt.service';
import type { UserWithPermissions } from '../../../src/auth/types/auth.types';

describe('JwtAuthService', () => {
  const secret = 'super-secret-jwt-key-1234567890';
  const service = new JwtAuthService(secret);

  const mockUser: UserWithPermissions = {
    id: 'usr-123',
    email: 'student@padhaku.app',
    passwordHash: 'hash',
    fullName: 'Student User',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    roles: ['student'],
    permissions: ['notes:read'],
  };

  it('should generate valid access and refresh tokens', async () => {
    const { tokens, refreshTokenPlain } = await service.generateAuthTokens(mockUser, 'sess-123');

    expect(tokens.accessToken).toBeDefined();
    expect(tokens.refreshToken).toBeDefined();
    expect(tokens.tokenType).toBe('Bearer');
    expect(refreshTokenPlain).toBe(tokens.refreshToken);

    const accessClaims = await service.verifyToken(tokens.accessToken);
    expect(accessClaims.sub).toBe('usr-123');
    expect(accessClaims.email).toBe('student@padhaku.app');
    expect(accessClaims.roles).toEqual(['student']);
    expect(accessClaims.permissions).toEqual(['notes:read']);
    expect(accessClaims.type).toBe('access');
  });

  it('should reject tokens signed with a different secret', async () => {
    const { tokens } = await service.generateAuthTokens(mockUser, 'sess-123');
    const wrongService = new JwtAuthService('wrong-secret-key-1234567890');

    await expect(wrongService.verifyToken(tokens.accessToken)).rejects.toThrow();
  });
});
