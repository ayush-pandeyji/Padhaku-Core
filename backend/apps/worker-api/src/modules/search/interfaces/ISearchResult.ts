/**
 * Represents a normalized search result returned by any search provider.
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
