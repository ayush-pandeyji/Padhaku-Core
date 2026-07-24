/**
 * Defines structural search filters (e.g. subject, entityType, branch, status, visibility).
 */
export interface ISearchFilters {
  entityType?: string;
  entityTypes?: string[];
  platformId?: string;
  subject?: string;
  branch?: string;
  semester?: number;
  status?: string;
  visibility?: string;
  tags?: string[];
  dateRange?: {
    start?: string;
    end?: string;
  };
  customFilters?: Record<string, unknown>;
}
