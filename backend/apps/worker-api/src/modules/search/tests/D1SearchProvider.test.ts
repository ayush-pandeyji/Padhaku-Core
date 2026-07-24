import { describe, expect, it, vi } from 'vitest';
import { D1SearchProvider } from '../providers/D1SearchProvider';
import { SearchDatabaseUnavailableError } from '../errors/SearchErrors';

describe('D1SearchProvider Layer', () => {
  it('throws SearchDatabaseUnavailableError when D1Database binding is missing', async () => {
    const provider = new D1SearchProvider(undefined);
    await expect(provider.search({ term: 'test' })).rejects.toThrow(SearchDatabaseUnavailableError);
  });

  it('healthCheck returns false when D1 database is undefined', async () => {
    const provider = new D1SearchProvider(undefined);
    const healthy = await provider.healthCheck();
    expect(healthy).toBe(false);
  });

  it('healthCheck returns true when D1 database is healthy', async () => {
    const mockDb = {
      prepare: vi.fn().mockReturnThis(),
      all: vi.fn().mockResolvedValue({ results: [{ healthy: 1 }] }),
    } as unknown as D1Database;

    const provider = new D1SearchProvider(mockDb);
    const healthy = await provider.healthCheck();
    expect(healthy).toBe(true);
  });

  it('executes parameterized SQL search query on D1', async () => {
    const mockDb = {
      prepare: vi.fn().mockReturnThis(),
      bind: vi.fn().mockReturnThis(),
      all: vi.fn().mockResolvedValue({
        results: [
          {
            id: 'doc_1',
            entity_type: 'note',
            entity_id: 'n_1',
            platform_id: 'p_1',
            title: 'Sample Note',
            popularity_score: 5.0,
            created_at: '2026-01-01T00:00:00Z',
            updated_at: '2026-01-01T00:00:00Z',
          },
        ],
      }),
    } as unknown as D1Database;

    const provider = new D1SearchProvider(mockDb);
    const results = await provider.search({ term: 'Sample' });
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('Sample Note');
    expect(mockDb.prepare).toHaveBeenCalled();
  });
});
