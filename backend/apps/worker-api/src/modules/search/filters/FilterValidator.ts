import type { FilterDefinition } from './FilterDefinition';
import { FilterOperator } from './FilterOperator';
import type { FilterContext } from './FilterContext';
import { SUPPORTED_FILTER_RULES } from './FilterRule';

/**
 * Validates filter structures, operators, types, toggles, and duplicate definitions.
 */
export class FilterValidator {
  /**
   * Evaluates if a filter specification is semantically and structurally valid.
   */
  public validate(
    definition: FilterDefinition,
    context: FilterContext,
  ): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    const config = context.configuration;

    // 1. Large payload protection (limit total filters, e.g. 50 rules)
    if (definition.clauses.length > 50) {
      errors.push('Filter payload too large. Maximum 50 filter clauses allowed.');
      return { isValid: false, errors };
    }

    const uniqueClauses = new Set<string>();

    for (const clause of definition.clauses) {
      const { field, operator, value } = clause;

      // 2. Null/empty check
      if (value === undefined || value === null || value === '') {
        errors.push(`Filter on field '${field}' has null or empty value.`);
        continue;
      }

      // 3. Unknown filter check
      const rule = SUPPORTED_FILTER_RULES.find((r) => r.field === field);
      if (!rule) {
        errors.push(`Unknown filter field: '${field}'.`);
        continue;
      }

      // 4. Check if filter is enabled via configuration
      if (!config.isEnabled(field)) {
        errors.push(`Filter field '${field}' is disabled by system configuration.`);
        continue;
      }

      // 5. Unknown operator check
      const validOperators = Object.values(FilterOperator) as string[];
      if (!validOperators.includes(operator)) {
        errors.push(`Unknown filter operator: '${operator}' on field '${field}'.`);
        continue;
      }

      // 6. Unsupported operator combination check
      if (!rule.allowedOperators.includes(operator)) {
        errors.push(`Operator '${operator}' is not supported for field '${field}'.`);
        continue;
      }

      // 7. Invalid type check
      if (!rule.validateType(value)) {
        errors.push(`Invalid value type for field '${field}'.`);
        continue;
      }

      // 8. Duplicate filter check
      const clauseKey = `${field}:${operator}:${JSON.stringify(value)}`;
      if (uniqueClauses.has(clauseKey)) {
        errors.push(`Duplicate filter clause detected: '${field}' with operator '${operator}'.`);
      } else {
        uniqueClauses.add(clauseKey);
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
