import type { ISearchProvider } from '../interfaces/ISearchProvider';
import { D1SearchProvider } from '../providers/D1SearchProvider';
import { VectorizeSearchProvider } from '../providers/VectorizeSearchProvider';
import { MeilisearchSearchProvider } from '../providers/MeilisearchSearchProvider';
import { TypesenseSearchProvider } from '../providers/TypesenseSearchProvider';
import { ElasticSearchProvider } from '../providers/ElasticSearchProvider';
import { OpenSearchProvider } from '../providers/OpenSearchProvider';
import type { SearchProviderType } from '../types/SearchTypes';

/**
 * Enterprise Search Provider Factory.
 * 
 * Guarantees that business logic and services remain completely decoupled from specific provider implementations.
 * Provider choice is resolved strictly via system configuration or runtime parameter (`SEARCH_PROVIDER=d1`, etc.).
 */
export class SearchProviderFactory {
  private static instanceMap: Map<string, ISearchProvider> = new Map();

  /**
   * Resolve and return an ISearchProvider instance based on configuration key.
   * 
   * @param providerType - Unique provider name key (d1, vectorize, typesense, meilisearch, elasticsearch, opensearch)
   */
  public static getProvider(providerType?: SearchProviderType | string): ISearchProvider {
    const selected = (providerType || 'd1').toLowerCase();

    if (SearchProviderFactory.instanceMap.has(selected)) {
      return SearchProviderFactory.instanceMap.get(selected)!;
    }

    let provider: ISearchProvider;

    switch (selected) {
      case 'vectorize':
        provider = new VectorizeSearchProvider();
        break;
      case 'typesense':
        provider = new TypesenseSearchProvider();
        break;
      case 'meilisearch':
        provider = new MeilisearchSearchProvider();
        break;
      case 'elasticsearch':
        provider = new ElasticSearchProvider();
        break;
      case 'opensearch':
        provider = new OpenSearchProvider();
        break;
      default:
        provider = new D1SearchProvider();
        break;
    }

    SearchProviderFactory.instanceMap.set(selected, provider);
    return provider;
  }

  /**
   * Reset internal provider registry cache (useful for isolated unit testing).
   */
  public static clearRegistry(): void {
    SearchProviderFactory.instanceMap.clear();
  }

  /**
   * Helper instance method to satisfy class instance capability if required by DI containers.
   */
  public createProvider(providerType?: SearchProviderType | string): ISearchProvider {
    return SearchProviderFactory.getProvider(providerType);
  }
}
