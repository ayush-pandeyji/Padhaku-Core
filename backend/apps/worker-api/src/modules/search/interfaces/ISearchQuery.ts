import type { ISearchFilters } from './ISearchFilters';
import type { ISearchOptions } from './ISearchOptions';

/**
 * Defines a query payload holding text and filtering configurations.
 * 
 * TODO: Implement sanitization sanitizing regex patterns in Sprint 2.
 */
export interface ISearchQuery {
  term: string;
  filters?: ISearchFilters;
  options?: ISearchOptions;
}
