import { describe, expect, it, vi } from 'vitest';
import { SearchResponseDTO } from '../dto/SearchResponseDTO';
import type { ISearchProvider } from '../interfaces/ISearchProvider';
import { SearchRepository } from '../repositories/SearchRepository';
import { SearchService } from '../services/SearchService';

describe('SearchService', () => {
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

  const mockDb = {
    prepare: vi.fn().mockReturnThis(),
    bind: vi.fn().mockReturnThis(),
    run: vi.fn().mockResolvedValue({ success: true }),
    all: vi.fn().mockResolvedValue({ results: [] }),
  } as unknown as D1Database;

  const mockPrincipal = { userId: 'usr_test', role: 'teacher' };

  it('should return a SearchResponseDTO', async () => {
    const repo = new SearchRepository(mockDb);
    const service = new SearchService(repo, mockProvider);
    const result = await service.search(mockPrincipal as never, {
      query: 'notes',
      filters: undefined,
      options: undefined,
    });
    expect(result).toBeInstanceOf(SearchResponseDTO);
    expect(result.results).toEqual([]);
    expect(result.totalHits).toBe(0);
  });
});
