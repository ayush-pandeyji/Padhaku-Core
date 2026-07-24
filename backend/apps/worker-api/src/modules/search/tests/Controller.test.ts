import { describe, expect, it, vi } from 'vitest';
import { SearchController } from '../controllers/SearchController';
import type { ISearchProvider } from '../interfaces/ISearchProvider';

/**
 * Unit tests for SearchController.
 *
 * TODO: Add full integration request/response tests in Sprint 2.
 */
describe('SearchController', () => {
  const mockProvider: ISearchProvider = {
    name: 'mock',
    search: vi.fn().mockResolvedValue([]),
    suggest: vi.fn().mockResolvedValue([]),
    indexDocument: vi.fn().mockResolvedValue(undefined),
    deleteDocument: vi.fn().mockResolvedValue(undefined),
    getIndexInfo: vi.fn().mockResolvedValue(null),
  };

  it('should instantiate SearchController without errors', () => {
    const controller = new SearchController(mockProvider);
    expect(controller).toBeDefined();
  });

  // TODO: Add tests for search() handler in Sprint 2
  // TODO: Add tests for suggestions() handler in Sprint 2
});
