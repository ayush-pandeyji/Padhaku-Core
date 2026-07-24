import type { FilterDefinition } from './FilterDefinition';

/**
 * Output of the Filter Engine pipeline containing standardized, validated filter criteria.
 */
export interface FilterResult {
  definition: FilterDefinition;
  warnings: string[];
  errors: string[];
}
