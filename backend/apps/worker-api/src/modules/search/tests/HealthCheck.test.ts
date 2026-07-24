import { describe, expect, it, vi } from 'vitest';
import { SearchRepository } from '../repositories/SearchRepository';
import { D1SearchProvider } from '../providers/D1SearchProvider';
import { VectorizeSearchProvider } from '../providers/VectorizeSearchProvider';

describe('HealthCheck System Verification', () => {
  it('checkHealth returns true for healthy D1 provider and D1 database', async () => {
    const mockDb = {
      prepare: vi.fn().mockReturnThis(),
      all: vi.fn().mockResolvedValue({ results: [{ healthy: 1 }] }),
    } as unknown as D1Database;

    const provider = new D1SearchProvider(mockDb);
    const repo = new SearchRepository(mockDb, provider);
    const healthy = await repo.checkHealth();
    expect(healthy).toBe(true);
  });

  it('checkHealth returns false for placeholder provider returning false', async () => {
    const provider = new VectorizeSearchProvider();
    const repo = new SearchRepository(undefined, provider);
    const healthy = await repo.checkHealth();
    expect(healthy).toBe(false);
  });
});
