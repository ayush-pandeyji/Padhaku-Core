/**
 * Enum of supported search filter comparison operators.
 */
export enum FilterOperator {
  EQUAL = 'eq',
  NOT_EQUAL = 'neq',
  GREATER_THAN = 'gt',
  GREATER_THAN_EQUAL = 'gte',
  LESS_THAN = 'lt',
  LESS_THAN_EQUAL = 'lte',
  CONTAINS = 'contains',
  STARTS_WITH = 'startsWith',
  ENDS_WITH = 'endsWith',
  BETWEEN = 'between',
  IN = 'in',
  NOT_IN = 'notin',
  EXISTS = 'exists',
  NOT_EXISTS = 'notexists',

  // Future extensions placeholders
  REGEX = 'regex',
  SEMANTIC = 'semantic',
}
