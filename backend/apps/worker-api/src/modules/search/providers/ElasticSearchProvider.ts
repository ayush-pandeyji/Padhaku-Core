import type { ISearchIndex } from '../interfaces/ISearchIndex';
import type { ISearchProvider } from '../interfaces/ISearchProvider';
import type { ISearchQuery } from '../interfaces/ISearchQuery';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { ISearchSuggestion } from '../interfaces/ISearchSuggestion';

/**
 * Elasticsearch provider for enterprise-grade distributed search.
 *
 * TODO: Hook up Elasticsearch REST client and index lifecycle in Sprint 2.
 */
export class ElasticSearchProvider implements ISearchProvider {
  public name = 'elasticsearch';

  public async search(_query: ISearchQuery): Promise<ISearchResult[]> {
    // TODO: Perform Elasticsearch DSL search queries
    return [];
  }

  public async suggest(_term: string): Promise<ISearchSuggestion[]> {
    // TODO: Query Elasticsearch completion suggester
    return [];
  }

  public async indexDocument(
    _indexName: string,
    _documentId: string,
    _data: Record<string, unknown>,
  ): Promise<void> {
    // TODO: Index document via Elasticsearch _index API
  }

  public async deleteDocument(_indexName: string, _documentId: string): Promise<void> {
    // TODO: Delete document via Elasticsearch _delete API
  }

  public async getIndexInfo(_indexName: string): Promise<ISearchIndex | null> {
    // TODO: Fetch Elasticsearch index stats and metadata
    return null;
  }
}
