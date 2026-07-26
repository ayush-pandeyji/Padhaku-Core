import { describe, expect, it, vi } from 'vitest';
import { SearchRepository } from '../repositories/SearchRepository';
import type { ISearchProvider } from '../interfaces/ISearchProvider';
import type { SearchDocument } from '../models/SearchDocument';

describe('SearchRepository Layer', () => {
  const mockProvider: ISearchProvider = {
    name: 'mock',
    search: vi
      .fn()
      .mockResolvedValue([
        { id: 'res_1', entityType: 'note', title: 'Test Note', score: 1.0, payload: {} },
      ]),
    index: vi.fn().mockResolvedValue(undefined),
    update: vi.fn().mockResolvedValue(undefined),
    delete: vi.fn().mockResolvedValue(undefined),
    bulkIndex: vi.fn().mockResolvedValue(undefined),
    bulkDelete: vi.fn().mockResolvedValue(undefined),
    suggest: vi.fn().mockResolvedValue([{ text: 'math', score: 10 }]),
    recent: vi.fn().mockResolvedValue([{ query: 'algebra', timestamp: new Date().toISOString() }]),
    trending: vi.fn().mockResolvedValue([{ query: 'calculus', count: 50 }]),
    healthCheck: vi.fn().mockResolvedValue(true),
    rebuild: vi.fn().mockResolvedValue(undefined),
  };

  const dummyDoc: SearchDocument = {
    id: 'doc_100',
    entityType: 'note',
    entityId: 'note_100',
    platformId: 'plat_1',
    title: 'Algebra Notes',
    content: 'Full algebra content',
    searchableContent: 'Algebra Notes Full algebra content',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  it('search delegates to active provider', async () => {
    const repo = new SearchRepository(undefined, mockProvider);
    const results = await repo.search({ term: 'algebra' });
    expect(mockProvider.search).toHaveBeenCalledWith({ term: 'algebra' });
    expect(results).toHaveLength(1);
    expect(results[0].title).toBe('Test Note');
  });

  it('createIndexEntry delegates to provider index', async () => {
    const repo = new SearchRepository(undefined, mockProvider);
    await repo.createIndexEntry(dummyDoc);
    expect(mockProvider.index).toHaveBeenCalledWith(dummyDoc);
  });

  it('updateIndexEntry delegates to provider update', async () => {
    const repo = new SearchRepository(undefined, mockProvider);
    await repo.updateIndexEntry('doc_100', { title: 'Updated Title' });
    expect(mockProvider.update).toHaveBeenCalledWith('doc_100', { title: 'Updated Title' });
  });

  it('deleteIndexEntry delegates to provider delete', async () => {
    const repo = new SearchRepository(undefined, mockProvider);
    await repo.deleteIndexEntry('doc_100');
    expect(mockProvider.delete).toHaveBeenCalledWith('doc_100');
  });

  it('checkHealth returns true when provider and DB are healthy', async () => {
    const repo = new SearchRepository(undefined, mockProvider);
    const healthy = await repo.checkHealth();
    expect(healthy).toBe(true);
  });

  it('triggerIndexRebuild delegates rebuild to provider', async () => {
    const repo = new SearchRepository(undefined, mockProvider);
    await repo.triggerIndexRebuild();
    expect(mockProvider.rebuild).toHaveBeenCalled();
  });
});
