import type { FilterConfiguration } from './FilterConfiguration';

/**
 * Filter context representing execution scopes.
 */
export interface FilterContext {
  userId: string;
  userRole?: string;
  platform: string;
  searchEntity?: string;
  query?: string;
  language?: string;
  configuration: FilterConfiguration;
  appliedFilters?: Record<string, unknown>;

  // Future AI context placeholder
  aiContextPlaceholder?: Record<string, unknown>;
}
