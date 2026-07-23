import { describe, expect, it } from 'vitest';
import { ApiKeyService } from '../../../src/auth/api-keys/api-key.service';

describe('ApiKeyService', () => {
  const service = new ApiKeyService();

  it('should generate valid API key structure with SHA-256 hash', async () => {
    const key = await service.generateApiKey();

    expect(key.rawKey.startsWith('pk_live_')).toBe(true);
    expect(key.keyPrefix).toBe(key.rawKey.substring(0, 12));
    expect(key.keyHash.length).toBe(64); // SHA-256 hex length
  });

  it('should validate API key format correctly', async () => {
    const key = await service.generateApiKey();
    expect(service.isApiKeyFormat(key.rawKey)).toBe(true);
    expect(service.isApiKeyFormat('invalid_key')).toBe(false);
  });
});
