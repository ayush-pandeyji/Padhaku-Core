import { describe, expect, it, vi } from 'vitest';
import { SearchController } from '../controllers/SearchController';
import type { ISearchProvider } from '../interfaces/ISearchProvider';

describe('SearchController', () => {
  const mockProvider: ISearchProvider = {
    name: 'mock',
    search: vi.fn().mockResolvedValue([]),
    index: vi.fn().mockResolvedValue(undefined),
    update: vi.fn().mockResolvedValue(undefined),
    delete: vi.fn().mockResolvedValue(undefined),
    bulkIndex: vi.fn().mockResolvedValue(undefined),
    bulkDelete: vi.fn().mockResolvedValue(undefined),
    suggest: vi.fn().mockResolvedValue([]),
    recent: vi.fn().mockResolvedValue([]),
    trending: vi.fn().mockResolvedValue([]),
    healthCheck: vi.fn().mockResolvedValue(true),
    rebuild: vi.fn().mockResolvedValue(undefined),
    indexDocument: vi.fn().mockResolvedValue(undefined),
    deleteDocument: vi.fn().mockResolvedValue(undefined),
    getIndexInfo: vi.fn().mockResolvedValue(null),
  };

  it('should instantiate SearchController without errors', () => {
    const controller = new SearchController(mockProvider);
    expect(controller).toBeDefined();
  });
});
