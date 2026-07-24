import type { ISearchProvider } from '../interfaces/ISearchProvider';
import type { ISearchQuery } from '../interfaces/ISearchQuery';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { ISearchSuggestion } from '../interfaces/ISearchSuggestion';
import type { ISearchIndex } from '../interfaces/ISearchIndex';
import type { SearchDocument } from '../models/SearchDocument';
import type { RecentSearchDTO } from '../dto/RecentSearchDTO';
import type { TrendingSearchDTO } from '../dto/TrendingSearchDTO';

/**
 * Typesense REST Search Provider implementation stub.
 */
export class TypesenseSearchProvider implements ISearchProvider {
  public readonly name = 'typesense';

  public async search(_query: ISearchQuery): Promise<ISearchResult[]> {
    // TODO: Implement Typesense search endpoint call in Sprint 2
    return [];
  }

  public async index(_document: SearchDocument): Promise<void> {
    // TODO: Implement Typesense document creation in Sprint 2
  }

  public async update(_id: string, _document: Partial<SearchDocument>): Promise<void> {
    // TODO: Implement Typesense document update in Sprint 2
  }

  public async delete(_id: string): Promise<void> {
    // TODO: Implement Typesense document deletion in Sprint 2
  }

  public async bulkIndex(_documents: SearchDocument[]): Promise<void> {
    // TODO: Implement Typesense import batch documents in Sprint 2
  }

  public async bulkDelete(_ids: string[]): Promise<void> {
    // TODO: Implement Typesense delete by query/ids in Sprint 2
  }

  public async suggest(_term: string): Promise<ISearchSuggestion[]> {
    // TODO: Implement Typesense multi_search for autocomplete in Sprint 2
    return [];
  }

  public async recent(_userId: string, _limit?: number): Promise<RecentSearchDTO[]> {
    return [];
  }

  public async trending(_limit?: number): Promise<TrendingSearchDTO[]> {
    return [];
  }

  public async healthCheck(): Promise<boolean> {
    // TODO: Implement Typesense /health check in Sprint 2
    return true;
  }

  public async rebuild(): Promise<void> {
    // TODO: Implement schema drop & collection recreate in Sprint 2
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
