import type { ISearchProvider } from '../interfaces/ISearchProvider';
import type { ISearchQuery } from '../interfaces/ISearchQuery';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { ISearchSuggestion } from '../interfaces/ISearchSuggestion';
import type { ISearchIndex } from '../interfaces/ISearchIndex';
import type { SearchDocument } from '../models/SearchDocument';
import type { RecentSearchDTO } from '../dto/RecentSearchDTO';
import type { TrendingSearchDTO } from '../dto/TrendingSearchDTO';
import { SearchProviderNotImplementedError } from '../errors/SearchErrors';

/**
 * Cloudflare Vectorize Search Provider Placeholder.
 */
export class VectorizeSearchProvider implements ISearchProvider {
  public readonly name = 'vectorize';

  public async search(_query: ISearchQuery): Promise<ISearchResult[]> {
    throw new SearchProviderNotImplementedError(this.name, 'search');
  }

  public async index(_document: SearchDocument): Promise<void> {
    throw new SearchProviderNotImplementedError(this.name, 'index');
  }

  public async update(_id: string, _document: Partial<SearchDocument>): Promise<void> {
    throw new SearchProviderNotImplementedError(this.name, 'update');
  }

  public async delete(_id: string): Promise<void> {
    throw new SearchProviderNotImplementedError(this.name, 'delete');
  }

  public async bulkIndex(_documents: SearchDocument[]): Promise<void> {
    throw new SearchProviderNotImplementedError(this.name, 'bulkIndex');
  }

  public async bulkDelete(_ids: string[]): Promise<void> {
    throw new SearchProviderNotImplementedError(this.name, 'bulkDelete');
  }

  public async suggest(_term: string): Promise<ISearchSuggestion[]> {
    throw new SearchProviderNotImplementedError(this.name, 'suggest');
  }

  public async recent(_userId: string, _limit?: number): Promise<RecentSearchDTO[]> {
    throw new SearchProviderNotImplementedError(this.name, 'recent');
  }

  public async trending(_limit?: number): Promise<TrendingSearchDTO[]> {
    throw new SearchProviderNotImplementedError(this.name, 'trending');
  }

  public async healthCheck(): Promise<boolean> {
    return false;
  }

  public async rebuild(): Promise<void> {
    throw new SearchProviderNotImplementedError(this.name, 'rebuild');
  }

  public async indexDocument(
    _indexName: string,
    _documentId: string,
    _data: Record<string, unknown>,
  ): Promise<void> {
    throw new SearchProviderNotImplementedError(this.name, 'indexDocument');
  }

  public async deleteDocument(_indexName: string, _documentId: string): Promise<void> {
    throw new SearchProviderNotImplementedError(this.name, 'deleteDocument');
  }

  public async getIndexInfo(_indexName: string): Promise<ISearchIndex | null> {
    return null;
  }
}
