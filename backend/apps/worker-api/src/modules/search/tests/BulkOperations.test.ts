import { describe, expect, it, vi } from 'vitest';
import { D1SearchProvider } from '../providers/D1SearchProvider';
import type { SearchDocument } from '../models/SearchDocument';

describe('D1 Bulk Indexing and Deletion Operations', () => {
  const dummyDoc = (id: string): SearchDocument => ({
    id: `doc_${id}`,
    entityType: 'note',
    entityId: id,
    platformId: 'plat_1',
    title: `Note ${id}`,
    content: `Content ${id}`,
    searchableContent: `Note ${id} Content ${id}`,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  it('bulkIndex executes batch chunking on D1 without throwing', async () => {
    const mockDb = {
      prepare: vi.fn().mockReturnThis(),
      bind: vi.fn().mockReturnThis(),
      batch: vi.fn().mockResolvedValue([]),
    } as unknown as D1Database;

    const provider = new D1SearchProvider(mockDb);
    const docs = Array.from({ length: 120 }, (_, i) => dummyDoc(String(i)));

    await provider.bulkIndex(docs);
    // Should call db.batch 3 times (50 + 50 + 20)
    expect(mockDb.batch).toHaveBeenCalledTimes(3);
  });

  it('bulkDelete executes batch chunking on D1 without throwing', async () => {
    const mockDb = {
      prepare: vi.fn().mockReturnThis(),
      bind: vi.fn().mockReturnThis(),
      batch: vi.fn().mockResolvedValue([]),
    } as unknown as D1Database;

    const provider = new D1SearchProvider(mockDb);
    const ids = Array.from({ length: 110 }, (_, i) => `doc_${i}`);

    await provider.bulkDelete(ids);
    // Should call db.batch 3 times (50 + 50 + 10)
    expect(mockDb.batch).toHaveBeenCalledTimes(3);
  });
});
