import { describe, expect, it } from 'vitest';
import { D1SearchProvider } from '../providers/D1SearchProvider';
import { VectorizeSearchProvider } from '../providers/VectorizeSearchProvider';
import { MeilisearchSearchProvider } from '../providers/MeilisearchSearchProvider';
import { TypesenseSearchProvider } from '../providers/TypesenseSearchProvider';
import { ElasticSearchProvider } from '../providers/ElasticSearchProvider';

/**
 * Unit tests for all Search Providers.
 *
 * TODO: Add provider-specific search query tests in Sprint 2.
 */
describe('SearchProviders', () => {
  const providers = [
    new D1SearchProvider(),
    new VectorizeSearchProvider(),
    new MeilisearchSearchProvider(),
    new TypesenseSearchProvider(),
    new ElasticSearchProvider(),
  ];

  for (const provider of providers) {
    it(`${provider.name} provider should return empty results (stub)`, async () => {
      const results = await provider.search({ term: 'test' });
      expect(results).toEqual([]);
    });

    it(`${provider.name} provider should return empty suggestions (stub)`, async () => {
      const suggestions = await provider.suggest('test');
      expect(suggestions).toEqual([]);
    });

    it(`${provider.name} provider getIndexInfo should return null (stub)`, async () => {
      const info = await provider.getIndexInfo('test_index');
      expect(info).toBeNull();
    });
  }

  // TODO: Add provider-level integration tests in Sprint 2
});
