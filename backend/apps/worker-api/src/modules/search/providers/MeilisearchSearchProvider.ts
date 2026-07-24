import type { ISearchIndex } from '../interfaces/ISearchIndex';
import type { ISearchProvider } from '../interfaces/ISearchProvider';
import type { ISearchQuery } from '../interfaces/ISearchQuery';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { ISearchSuggestion } from '../interfaces/ISearchSuggestion';

/**
 * Meilisearch provider executing full-text instant search requests.
 * 
 * TODO: Hook up Meilisearch REST client in Sprint 2.
 */
export class MeilisearchSearchProvider implements ISearchProvider {
  public name = 'meilisearch';

  public async search(_query: ISearchQuery): Promise<ISearchResult[]> {
    // TODO: Perform Meilisearch REST client queries
    return [];
  }

  public async suggest(_term: string): Promise<ISearchSuggestion[]> {
    // TODO: Fetch suggestions from Meilisearch index
    return [];
  }

  public async indexDocument(
    _indexName: string,
    _documentId: string,
    _data: Record<string, unknown>,
  ): Promise<void> {
    // TODO: Index document metadata via Meilisearch client
  }

  public async deleteDocument(_indexName: string, _documentId: string): Promise<void> {
    // TODO: Delete Meilisearch document records
  }

  public async getIndexInfo(_indexName: string): Promise<ISearchIndex | null> {
    // TODO: Fetch Meilisearch index statistics
    return null;
  }
}
