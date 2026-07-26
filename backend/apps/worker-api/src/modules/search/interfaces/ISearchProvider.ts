import type { ISearchQuery } from './ISearchQuery';
import type { ISearchResult } from './ISearchResult';
import type { ISearchSuggestion } from './ISearchSuggestion';
import type { ISearchIndex } from './ISearchIndex';
import type { SearchDocument } from '../models/SearchDocument';
import type { RecentSearchDTO } from '../dto/RecentSearchDTO';
import type { TrendingSearchDTO } from '../dto/TrendingSearchDTO';

/**
 * Enterprise Search Provider Interface contract.
 * Every search engine backend provider must implement this full lifecycle contract.
 */
export interface ISearchProvider {
  /** Unique system identifier for the provider (e.g., 'd1', 'vectorize', 'typesense', 'meilisearch', 'elasticsearch', 'opensearch') */
  name: string;

  /** Query search results matching criteria */
  search(query: ISearchQuery): Promise<ISearchResult[]>;

  /** Index a single document into the search backend */
  index(document: SearchDocument): Promise<void>;

  /** Update an existing indexed document */
  update(id: string, document: Partial<SearchDocument>): Promise<void>;

  /** Delete a document from the search index by ID */
  delete(id: string): Promise<void>;

  /** Bulk index multiple documents for batch efficiency */
  bulkIndex(documents: SearchDocument[]): Promise<void>;

  /** Bulk delete multiple documents from the index */
  bulkDelete(ids: string[]): Promise<void>;

  /** Fetch auto-completion suggestions for a term */
  suggest(term: string): Promise<ISearchSuggestion[]>;

  /** Fetch recent search queries for a specific user */
  recent(userId: string, limit?: number): Promise<RecentSearchDTO[]>;

  /** Fetch top trending search queries across the platform */
  trending(limit?: number): Promise<TrendingSearchDTO[]>;

  /** Perform system health check for provider backend readiness */
  healthCheck(): Promise<boolean>;

  /** Trigger index rebuild/re-indexing pipeline */
  rebuild(): Promise<void>;

  // Legacy compatibility helpers
  indexDocument?(
    indexName: string,
    documentId: string,
    data: Record<string, unknown>,
  ): Promise<void>;
  deleteDocument?(indexName: string, documentId: string): Promise<void>;
  getIndexInfo?(indexName: string): Promise<ISearchIndex | null>;
}
