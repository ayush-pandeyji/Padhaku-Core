import type { ISearchFilters } from './ISearchFilters';
import type { ISearchOptions } from './ISearchOptions';

/**
 * Defines a query payload holding text and filtering configurations.
 */
export interface ISearchQuery {
  term: string;
  filters?: ISearchFilters;
  options?: ISearchOptions;
}
