import { describe, expect, it, vi } from 'vitest';
import { SearchRepository } from '../repositories/SearchRepository';

/**
 * Unit tests for SearchRepository.
 *
 * TODO: Add full D1 query assertion tests in Sprint 2.
 */
describe('SearchRepository', () => {
  const mockDb = {
    prepare: vi.fn().mockReturnThis(),
    bind: vi.fn().mockReturnThis(),
    run: vi.fn().mockResolvedValue({ success: true }),
    all: vi.fn().mockResolvedValue({ results: [] }),
  } as unknown as D1Database;

  it('should instantiate SearchRepository without errors', () => {
    const repo = new SearchRepository(mockDb);
    expect(repo).toBeDefined();
  });

  it('should return empty array for getRecentSearches()', async () => {
    const repo = new SearchRepository(mockDb);
    const results = await repo.getRecentSearches('user_123');
    expect(results).toEqual([]);
  });

  // TODO: Add tests for logQuery() in Sprint 2
});
