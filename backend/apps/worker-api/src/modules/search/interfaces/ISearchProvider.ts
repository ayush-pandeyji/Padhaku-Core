import type { ISearchQuery } from './ISearchQuery';
import type { ISearchResult } from './ISearchResult';
import type { ISearchSuggestion } from './ISearchSuggestion';
import type { ISearchIndex } from './ISearchIndex';

/**
 * Interface contract to register external search provider platforms.
 * 
 * TODO: Setup error retry adapters for remote endpoints in Sprint 2.
 */
export interface ISearchProvider {
  name: string;
  search(query: ISearchQuery): Promise<ISearchResult[]>;
  suggest(term: string): Promise<ISearchSuggestion[]>;
  indexDocument(indexName: string, documentId: string, data: Record<string, unknown>): Promise<void>;
  deleteDocument(indexName: string, documentId: string): Promise<void>;
  getIndexInfo(indexName: string): Promise<ISearchIndex | null>;
}
