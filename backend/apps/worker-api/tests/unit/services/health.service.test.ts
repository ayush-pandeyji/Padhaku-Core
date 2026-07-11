import { describe, expect, it, vi } from 'vitest';
import { HealthService } from '../../../src/services/health.service';
import type { Env } from '../../../src/types/env.types';

describe('HealthService', () => {
  const healthService = new HealthService();

  it('should return correct liveness format', () => {
    const result = healthService.getLiveness();
    expect(result.status).toBe('ok');
    expect(result.version).toBe('1.0.0');
    expect(result.timestamp).toBeDefined();
  });

  it('should return correct readiness format and error status when bindings are missing', async () => {
    const mockEnv = {} as Env;
    const result = await healthService.getReadiness(mockEnv);

    expect(result.status).toBe('not_ready');
    expect(result.checks?.d1_database).toBe('error');
    expect(result.checks?.r2_storage).toBe('error');
    expect(result.checks?.kv_namespace).toBe('error');
    expect(result.checks?.gemini_api).toBe('error');
    expect(result.errors?.length).toBeGreaterThan(0);
  });

  it('should return ready status when all bindings work', async () => {
    const mockD1 = {
      prepare: vi.fn().mockReturnValue({
        first: vi.fn().mockResolvedValue({ 1: 1 }),
      }),
    };

    const mockR2 = {
      list: vi.fn().mockResolvedValue({ objects: [] }),
    };

    const mockKV = {
      get: vi.fn().mockImplementation((key) => {
        if (key === 'health:gemini_api:status') {
          return Promise.resolve(JSON.stringify({ status: 'ok' }));
        }
        return Promise.resolve(null);
      }),
    };

    const mockEnv = {
      DB: mockD1,
      BUCKET: mockR2,
      KV: mockKV,
      GEMINI_API_KEY: 'mock-key',
      API_VERSION: 'v1',
      ENVIRONMENT: 'development',
    } as unknown as Env;

    const result = await healthService.getReadiness(mockEnv);
    expect(result.status).toBe('ready');
    expect(result.checks?.d1_database).toBe('ok');
    expect(result.checks?.r2_storage).toBe('ok');
    expect(result.checks?.kv_namespace).toBe('ok');
    expect(result.checks?.gemini_api).toBe('ok');
    expect(result.errors).toBeUndefined();
  });
});
