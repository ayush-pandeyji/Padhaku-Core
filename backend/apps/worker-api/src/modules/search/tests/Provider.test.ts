import { describe, expect, it, vi } from 'vitest';
import { D1SearchProvider } from '../providers/D1SearchProvider';
import { VectorizeSearchProvider } from '../providers/VectorizeSearchProvider';
import { MeilisearchSearchProvider } from '../providers/MeilisearchSearchProvider';
import { TypesenseSearchProvider } from '../providers/TypesenseSearchProvider';
import { ElasticSearchProvider } from '../providers/ElasticSearchProvider';
import { OpenSearchProvider } from '../providers/OpenSearchProvider';
import { SearchProviderNotImplementedError } from '../errors/SearchErrors';
import type { SearchDocument } from '../models/SearchDocument';

describe('SearchProviders Implementation & Placeholder Contracts', () => {
  const dummyDoc: SearchDocument = {
    id: 'doc_123',
    entityType: 'note',
    entityId: 'note_123',
    platformId: 'plat_1',
    title: 'Test Document',
    content: 'Sample content',
    searchableContent: 'Test Document Sample content',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const mockDb = {
    prepare: vi.fn().mockReturnThis(),
    bind: vi.fn().mockReturnThis(),
    run: vi.fn().mockResolvedValue({ success: true }),
    all: vi.fn().mockResolvedValue({ results: [{ healthy: 1 }] }),
    batch: vi.fn().mockResolvedValue([]),
  } as unknown as D1Database;

  describe('D1SearchProvider (Concrete Provider)', () => {
    const provider = new D1SearchProvider(mockDb);

    it('search returns result array', async () => {
      const results = await provider.search({ term: 'test' });
      expect(Array.isArray(results)).toBe(true);
    });

    it('index completes successfully', async () => {
      await expect(provider.index(dummyDoc)).resolves.not.toThrow();
    });

    it('update completes successfully', async () => {
      await expect(provider.update('doc_123', { title: 'Updated' })).resolves.not.toThrow();
    });

    it('delete completes successfully', async () => {
      await expect(provider.delete('doc_123')).resolves.not.toThrow();
    });

    it('bulkIndex completes successfully', async () => {
      await expect(provider.bulkIndex([dummyDoc])).resolves.not.toThrow();
    });

    it('bulkDelete completes successfully', async () => {
      await expect(provider.bulkDelete(['doc_123'])).resolves.not.toThrow();
    });

    it('suggest returns suggestion array', async () => {
      const suggestions = await provider.suggest('test');
      expect(Array.isArray(suggestions)).toBe(true);
    });

    it('recent returns recent queries array', async () => {
      const recent = await provider.recent('usr_1');
      expect(Array.isArray(recent)).toBe(true);
    });

    it('trending returns trending array', async () => {
      const trending = await provider.trending();
      expect(Array.isArray(trending)).toBe(true);
    });

    it('healthCheck returns true when healthy', async () => {
      const healthy = await provider.healthCheck();
      expect(healthy).toBe(true);
    });
  });

  const placeholders = [
    new VectorizeSearchProvider(),
    new MeilisearchSearchProvider(),
    new TypesenseSearchProvider(),
    new ElasticSearchProvider(),
    new OpenSearchProvider(),
  ];

  for (const provider of placeholders) {
    describe(`Placeholder Provider: ${provider.name}`, () => {
      it('search throws SearchProviderNotImplementedError', async () => {
        await expect(provider.search({ term: 'test' })).rejects.toThrow(
          SearchProviderNotImplementedError,
        );
      });

      it('index throws SearchProviderNotImplementedError', async () => {
        await expect(provider.index(dummyDoc)).rejects.toThrow(SearchProviderNotImplementedError);
      });

      it('update throws SearchProviderNotImplementedError', async () => {
        await expect(provider.update('doc_123', { title: 'Updated' })).rejects.toThrow(
          SearchProviderNotImplementedError,
        );
      });

      it('delete throws SearchProviderNotImplementedError', async () => {
        await expect(provider.delete('doc_123')).rejects.toThrow(SearchProviderNotImplementedError);
      });

      it('bulkIndex throws SearchProviderNotImplementedError', async () => {
        await expect(provider.bulkIndex([dummyDoc])).rejects.toThrow(
          SearchProviderNotImplementedError,
        );
      });

      it('bulkDelete throws SearchProviderNotImplementedError', async () => {
        await expect(provider.bulkDelete(['doc_123'])).rejects.toThrow(
          SearchProviderNotImplementedError,
        );
      });

      it('suggest throws SearchProviderNotImplementedError', async () => {
        await expect(provider.suggest('test')).rejects.toThrow(SearchProviderNotImplementedError);
      });

      it('healthCheck returns false', async () => {
        const healthy = await provider.healthCheck();
        expect(healthy).toBe(false);
      });
    });
  }
});
