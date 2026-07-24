import { describe, expect, it, vi } from 'vitest';
import { SearchRepository } from '../repositories/SearchRepository';
import { D1SearchProvider } from '../providers/D1SearchProvider';

describe('SearchRepository Integration', () => {
  const mockDb = {
    prepare: vi.fn().mockReturnThis(),
    bind: vi.fn().mockReturnThis(),
    run: vi.fn().mockResolvedValue({ success: true }),
    all: vi.fn().mockResolvedValue({ results: [] }),
  } as unknown as D1Database;

  it('should instantiate SearchRepository without errors', () => {
    const provider = new D1SearchProvider(mockDb);
    const repo = new SearchRepository(mockDb, provider);
    expect(repo).toBeDefined();
  });

  it('should return empty array for getRecentSearches()', async () => {
    const provider = new D1SearchProvider(mockDb);
    const repo = new SearchRepository(mockDb, provider);
    const results = await repo.getRecentSearches('user_123');
    expect(results).toEqual([]);
  });
});
