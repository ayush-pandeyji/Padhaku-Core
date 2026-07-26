import type { ISearchFilters } from '../interfaces/ISearchFilters';

/**
 * Filter Engine resolving abstract search options into provider-specific query filters.
 * Overridden by FilterEngine.
 */
export class SearchFilterEngine {
  public buildFilters(_filters: ISearchFilters): Record<string, unknown> {
    return {};
  }
}
