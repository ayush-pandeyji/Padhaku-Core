/**
 * Represents a normalized search result returned by any search provider.
 * 
 * TODO: Integrate highlights with rich text formatter in Sprint 2.
 */
export interface ISearchResult {
  id: string;
  score: number;
  entityType: string;
  title: string;
  snippet?: string;
  payload: Record<string, unknown>;
  highlights?: Record<string, string[]>;
}
