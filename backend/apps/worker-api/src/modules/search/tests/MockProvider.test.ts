import { describe, expect, it, vi } from 'vitest';
import { SearchRepository } from '../repositories/SearchRepository';
import type { ISearchProvider } from '../interfaces/ISearchProvider';

describe('MockProvider Repository Integration', () => {
  it('allows injecting custom MockProvider into SearchRepository', async () => {
    const mockProvider: ISearchProvider = {
      name: 'test-mock',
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
    };

    const repo = new SearchRepository(undefined, mockProvider);
    await repo.deleteIndexEntry('id_1');
    expect(mockProvider.delete).toHaveBeenCalledWith('id_1');
  });
});
