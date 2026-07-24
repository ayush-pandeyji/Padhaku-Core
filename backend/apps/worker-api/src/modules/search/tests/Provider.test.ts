import { describe, expect, it } from 'vitest';
import { D1SearchProvider } from '../providers/D1SearchProvider';
import { VectorizeSearchProvider } from '../providers/VectorizeSearchProvider';
import { MeilisearchSearchProvider } from '../providers/MeilisearchSearchProvider';
import { TypesenseSearchProvider } from '../providers/TypesenseSearchProvider';
import { ElasticSearchProvider } from '../providers/ElasticSearchProvider';
import { OpenSearchProvider } from '../providers/OpenSearchProvider';
import type { SearchDocument } from '../models/SearchDocument';

describe('SearchProviders Expanded Contracts', () => {
  const providers = [
    new D1SearchProvider(),
    new VectorizeSearchProvider(),
    new MeilisearchSearchProvider(),
    new TypesenseSearchProvider(),
    new ElasticSearchProvider(),
    new OpenSearchProvider(),
  ];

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

  for (const provider of providers) {
    describe(`Provider: ${provider.name}`, () => {
      it('search should return array stub', async () => {
        const results = await provider.search({ term: 'test' });
        expect(Array.isArray(results)).toBe(true);
      });

      it('index should execute without throwing', async () => {
        await expect(provider.index(dummyDoc)).resolves.not.toThrow();
      });

      it('update should execute without throwing', async () => {
        await expect(provider.update('doc_123', { title: 'Updated' })).resolves.not.toThrow();
      });

      it('delete should execute without throwing', async () => {
        await expect(provider.delete('doc_123')).resolves.not.toThrow();
      });

      it('bulkIndex should execute without throwing', async () => {
        await expect(provider.bulkIndex([dummyDoc])).resolves.not.toThrow();
      });

      it('bulkDelete should execute without throwing', async () => {
        await expect(provider.bulkDelete(['doc_123'])).resolves.not.toThrow();
      });

      it('suggest should return array stub', async () => {
        const suggestions = await provider.suggest('test');
        expect(Array.isArray(suggestions)).toBe(true);
      });

      it('recent should return array stub', async () => {
        const recent = await provider.recent('usr_1');
        expect(Array.isArray(recent)).toBe(true);
      });

      it('trending should return array stub', async () => {
        const trending = await provider.trending();
        expect(Array.isArray(trending)).toBe(true);
      });

      it('healthCheck should return boolean true', async () => {
        const healthy = await provider.healthCheck();
        expect(healthy).toBe(true);
      });

      it('rebuild should execute without throwing', async () => {
        await expect(provider.rebuild()).resolves.not.toThrow();
      });
    });
  }
});
