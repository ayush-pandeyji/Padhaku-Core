/**
 * Defines structural search filters (e.g. subject, batch year, file size).
 * 
 * TODO: Implement runtime validation and mapping to target provider query syntax in Sprint 2.
 */
export interface ISearchFilters {
  entityTypes?: string[];
  tags?: string[];
  dateRange?: {
    start?: string;
    end?: string;
  };
  customFilters?: Record<string, unknown>;
}
