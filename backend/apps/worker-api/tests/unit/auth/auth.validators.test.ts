import { describe, expect, it } from 'vitest';
import {
  createApiKeySchema,
  loginSchema,
  passwordSchema,
  refreshTokenSchema,
  registerSchema,
} from '../../../src/auth/validators/auth.validators';

describe('Auth Validators', () => {
  describe('passwordSchema', () => {
    it('should validate compliant passwords', () => {
      expect(passwordSchema.safeParse('ValidPass1').success).toBe(true);
    });

    it('should reject non-compliant passwords', () => {
      expect(passwordSchema.safeParse('short1').success).toBe(false); // too short
      expect(passwordSchema.safeParse('lowercase123').success).toBe(false); // no uppercase
      expect(passwordSchema.safeParse('UPPERCASE123').success).toBe(false); // no lowercase
      expect(passwordSchema.safeParse('NoNumbersHere').success).toBe(false); // no numbers
    });
  });

  describe('registerSchema', () => {
    it('should validate valid registration inputs', () => {
      const input = {
        email: 'user@padhaku.app',
        password: 'SecurePass123',
        fullName: 'Test User',
      };
      expect(registerSchema.safeParse(input).success).toBe(true);
    });
  });

  describe('loginSchema', () => {
    it('should validate valid login inputs', () => {
      const input = {
        email: 'user@padhaku.app',
        password: 'AnyPassword',
      };
      expect(loginSchema.safeParse(input).success).toBe(true);
    });
  });

  describe('refreshTokenSchema', () => {
    it('should validate refresh token string', () => {
      expect(refreshTokenSchema.safeParse({ refreshToken: 'token-string' }).success).toBe(true);
    });
  });

  describe('createApiKeySchema', () => {
    it('should validate API key creation payload', () => {
      const input = {
        keyName: 'Dev Client',
        scopes: ['notes:read', 'quiz:write'],
        expiresInDays: 30,
      };
      expect(createApiKeySchema.safeParse(input).success).toBe(true);
    });
  });
});
