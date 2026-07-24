import { describe, expect, it, beforeEach } from 'vitest';
import { SearchProviderFactory } from '../factories/SearchProviderFactory';
import { D1SearchProvider } from '../providers/D1SearchProvider';
import { VectorizeSearchProvider } from '../providers/VectorizeSearchProvider';
import { MeilisearchSearchProvider } from '../providers/MeilisearchSearchProvider';
import { TypesenseSearchProvider } from '../providers/TypesenseSearchProvider';
import { ElasticSearchProvider } from '../providers/ElasticSearchProvider';
import { OpenSearchProvider } from '../providers/OpenSearchProvider';

describe('SearchProviderFactory', () => {
  beforeEach(() => {
    SearchProviderFactory.clearRegistry();
  });

  it('should return D1SearchProvider by default when no provider is specified', () => {
    const provider = SearchProviderFactory.getProvider();
    expect(provider).toBeInstanceOf(D1SearchProvider);
    expect(provider.name).toBe('d1');
  });

  it('should return VectorizeSearchProvider when vector is configured', () => {
    const provider = SearchProviderFactory.getProvider('vectorize');
    expect(provider).toBeInstanceOf(VectorizeSearchProvider);
    expect(provider.name).toBe('vectorize');
  });

  it('should return MeilisearchSearchProvider when meilisearch is configured', () => {
    const provider = SearchProviderFactory.getProvider('meilisearch');
    expect(provider).toBeInstanceOf(MeilisearchSearchProvider);
    expect(provider.name).toBe('meilisearch');
  });

  it('should return TypesenseSearchProvider when typesense is configured', () => {
    const provider = SearchProviderFactory.getProvider('typesense');
    expect(provider).toBeInstanceOf(TypesenseSearchProvider);
    expect(provider.name).toBe('typesense');
  });

  it('should return ElasticSearchProvider when elasticsearch is configured', () => {
    const provider = SearchProviderFactory.getProvider('elasticsearch');
    expect(provider).toBeInstanceOf(ElasticSearchProvider);
    expect(provider.name).toBe('elasticsearch');
  });

  it('should return OpenSearchProvider when opensearch is configured', () => {
    const provider = SearchProviderFactory.getProvider('opensearch');
    expect(provider).toBeInstanceOf(OpenSearchProvider);
    expect(provider.name).toBe('opensearch');
  });

  it('should cache and reuse singleton provider instances', () => {
    const provider1 = SearchProviderFactory.getProvider('d1');
    const provider2 = SearchProviderFactory.getProvider('d1');
    expect(provider1).toBe(provider2);
  });
});
