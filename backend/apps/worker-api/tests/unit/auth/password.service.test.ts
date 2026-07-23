import { describe, expect, it } from 'vitest';
import { PasswordService } from '../../../src/auth/password/password.service';

describe('PasswordService (PBKDF2 Web Crypto)', () => {
  const service = new PasswordService();
  const rawPassword = 'SecurePassword123!';

  it('should hash password into valid serialized PBKDF2 format', async () => {
    const hash = await service.hashPassword(rawPassword);
    expect(hash).toBeDefined();

    const parts = hash.split('$');
    expect(parts.length).toBe(5);
    expect(parts[0]).toBe('pbkdf2');
    expect(parts[1]).toBe('sha256');
    expect(parts[2]).toBe('100000');
    expect(parts[3].length).toBe(32); // 16 bytes hex = 32 chars
    expect(parts[4].length).toBe(64); // 32 bytes hex = 64 chars
  });

  it('should verify correct password successfully', async () => {
    const hash = await service.hashPassword(rawPassword);
    const isValid = await service.verifyPassword(rawPassword, hash);
    expect(isValid).toBe(true);
  });

  it('should reject incorrect password', async () => {
    const hash = await service.hashPassword(rawPassword);
    const isValid = await service.verifyPassword('WrongPassword123!', hash);
    expect(isValid).toBe(false);
  });

  it('should handle malformed hash strings gracefully', async () => {
    const isValid = await service.verifyPassword(rawPassword, 'invalid$hash$string');
    expect(isValid).toBe(false);
  });
});
