import type { FilterOperator } from './FilterOperator';

/**
 * Represents a single comparison clause in a filter search query.
 */
export interface FilterClause {
  field: string;
  operator: FilterOperator | string;
  value: any;
}

/**
 * Standardized filter container executed in the builder and validator.
 */
export interface FilterDefinition {
  clauses: FilterClause[];
}
