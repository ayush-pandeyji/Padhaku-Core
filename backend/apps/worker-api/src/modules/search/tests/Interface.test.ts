import { describe, expect, it } from 'vitest';
import type { ISearchProvider } from '../interfaces/ISearchProvider';
import type { SearchDocument } from '../models/SearchDocument';

describe('Search Module Interface Contracts', () => {
  it('should validate ISearchProvider signature types', () => {
    const dummyProvider: ISearchProvider = {
      name: 'mock-provider',
      search: async () => [],
      index: async () => {},
      update: async () => {},
      delete: async () => {},
      bulkIndex: async () => {},
      bulkDelete: async () => {},
      suggest: async () => [],
      recent: async () => [],
      trending: async () => [],
      healthCheck: async () => true,
      rebuild: async () => {},
    };

    expect(dummyProvider.name).toBe('mock-provider');
  });

  it('should validate SearchDocument field shape', () => {
    const doc: SearchDocument = {
      id: 'id_1',
      entityType: 'note',
      entityId: 'note_1',
      platformId: 'plat_1',
      title: 'Title',
      content: 'Content',
      searchableContent: 'Title Content',
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    };

    expect(doc.id).toBe('id_1');
    expect(doc.entityType).toBe('note');
  });
});
