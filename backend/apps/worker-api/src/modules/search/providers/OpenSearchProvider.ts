import type { ISearchProvider } from '../interfaces/ISearchProvider';
import type { ISearchQuery } from '../interfaces/ISearchQuery';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { ISearchSuggestion } from '../interfaces/ISearchSuggestion';
import type { ISearchIndex } from '../interfaces/ISearchIndex';
import type { SearchDocument } from '../models/SearchDocument';
import type { RecentSearchDTO } from '../dto/RecentSearchDTO';
import type { TrendingSearchDTO } from '../dto/TrendingSearchDTO';

/**
 * OpenSearch Provider implementation placeholder for AWS/OpenSearch cluster backend.
 */
export class OpenSearchProvider implements ISearchProvider {
  public readonly name = 'opensearch';

  public async search(_query: ISearchQuery): Promise<ISearchResult[]> {
    // TODO: Implement OpenSearch DSL query payload generation in Sprint 2
    return [];
  }

  public async index(_document: SearchDocument): Promise<void> {
    // TODO: Implement OpenSearch document indexing API in Sprint 2
  }

  public async update(_id: string, _document: Partial<SearchDocument>): Promise<void> {
    // TODO: Implement OpenSearch document update API in Sprint 2
  }

  public async delete(_id: string): Promise<void> {
    // TODO: Implement OpenSearch document delete API in Sprint 2
  }

  public async bulkIndex(_documents: SearchDocument[]): Promise<void> {
    // TODO: Implement OpenSearch bulk API in Sprint 2
  }

  public async bulkDelete(_ids: string[]): Promise<void> {
    // TODO: Implement OpenSearch bulk delete API in Sprint 2
  }

  public async suggest(_term: string): Promise<ISearchSuggestion[]> {
    // TODO: Implement OpenSearch completion suggester in Sprint 2
    return [];
  }

  public async recent(_userId: string, _limit?: number): Promise<RecentSearchDTO[]> {
    // TODO: Implement user history fetching in Sprint 2
    return [];
  }

  public async trending(_limit?: number): Promise<TrendingSearchDTO[]> {
    // TODO: Implement trending query aggregation in Sprint 2
    return [];
  }

  public async healthCheck(): Promise<boolean> {
    // TODO: Implement OpenSearch cluster _cluster/health endpoint check in Sprint 2
    return true;
  }

  public async rebuild(): Promise<void> {
    // TODO: Implement index mapping creation and re-indexing in Sprint 2
  }

  public async indexDocument(_indexName: string, _documentId: string, _data: Record<string, unknown>): Promise<void> {
    return;
  }

  public async deleteDocument(_indexName: string, _documentId: string): Promise<void> {
    return;
  }

  public async getIndexInfo(_indexName: string): Promise<ISearchIndex | null> {
    return null;
  }
}
