import type { ISearchFilters } from '../interfaces/ISearchFilters';
import type { ISearchOptions } from '../interfaces/ISearchOptions';

/**
 * Data transfer object mapping HTTP request parameters to the search service.
 * 
 * TODO: Add automatic Hono schema validators mapping in Sprint 2.
 */
export class SearchRequestDTO {
  public query!: string;
  public filters?: ISearchFilters;
  public options?: ISearchOptions;
}
