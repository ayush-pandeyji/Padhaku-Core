import type { ISearchProvider } from '../interfaces/ISearchProvider';
import type { ISearchQuery } from '../interfaces/ISearchQuery';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { ISearchSuggestion } from '../interfaces/ISearchSuggestion';
import type { ISearchIndex } from '../interfaces/ISearchIndex';
import type { SearchDocument } from '../models/SearchDocument';
import type { RecentSearchDTO } from '../dto/RecentSearchDTO';
import type { TrendingSearchDTO } from '../dto/TrendingSearchDTO';

/**
 * Cloudflare D1 Full-Text & Relational Search Provider implementation stub.
 */
export class D1SearchProvider implements ISearchProvider {
  public readonly name = 'd1';

  public async search(_query: ISearchQuery): Promise<ISearchResult[]> {
    // TODO: Implement D1 SQL LIKE / MATCH queries in Sprint 2
    return [];
  }

  public async index(_document: SearchDocument): Promise<void> {
    // TODO: Implement D1 search_index INSERT statement in Sprint 2
  }

  public async update(_id: string, _document: Partial<SearchDocument>): Promise<void> {
    // TODO: Implement D1 search_index UPDATE statement in Sprint 2
  }

  public async delete(_id: string): Promise<void> {
    // TODO: Implement D1 search_index soft/hard delete in Sprint 2
  }

  public async bulkIndex(_documents: SearchDocument[]): Promise<void> {
    // TODO: Implement D1 batch INSERT in Sprint 2
  }

  public async bulkDelete(_ids: string[]): Promise<void> {
    // TODO: Implement D1 batch DELETE in Sprint 2
  }

  public async suggest(_term: string): Promise<ISearchSuggestion[]> {
    // TODO: Implement D1 search_keywords autocomplete query in Sprint 2
    return [];
  }

  public async recent(_userId: string, _limit?: number): Promise<RecentSearchDTO[]> {
    // TODO: Implement D1 search_query_logs recent user queries query in Sprint 2
    return [];
  }

  public async trending(_limit?: number): Promise<TrendingSearchDTO[]> {
    // TODO: Implement D1 search_keywords trending queries aggregation in Sprint 2
    return [];
  }

  public async healthCheck(): Promise<boolean> {
    // TODO: Implement SELECT 1 D1 query check in Sprint 2
    return true;
  }

  public async rebuild(): Promise<void> {
    // TODO: Implement D1 table re-index procedure in Sprint 2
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
