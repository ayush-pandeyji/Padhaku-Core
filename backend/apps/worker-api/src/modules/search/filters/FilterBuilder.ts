import type { FilterDefinition, FilterClause } from './FilterDefinition';
import type { FilterOperator } from './FilterOperator';
import { SUPPORTED_FILTER_RULES } from './FilterRule';

/**
 * Standardized builder for assembling, merging, and normalizing search filters.
 */
export class FilterBuilder {
  private clauses: FilterClause[] = [];

  public static create(): FilterBuilder {
    return new FilterBuilder();
  }

  /**
   * Adds a single filter clause with value normalization.
   */
  public add(field: string, operator: FilterOperator | string, value: any): this {
    const normalizedField = field.trim();
    const normalizedOperator = typeof operator === 'string' ? operator.trim() : operator;
    const normalizedValue = this.normalize(value);

    this.clauses.push({
      field: normalizedField,
      operator: normalizedOperator,
      value: normalizedValue,
    });

    return this;
  }

  /**
   * Merges multiple filter clauses or definition specifications.
   */
  public merge(other: FilterDefinition | FilterClause[]): this {
    const list = Array.isArray(other) ? other : other.clauses;
    for (const c of list) {
      this.add(c.field, c.operator, c.value);
    }
    return this;
  }

  /**
   * Deduplicates clauses, rejects unsupported filters, and returns the final immutable FilterDefinition.
   */
  public build(): FilterDefinition {
    const seen = new Set<string>();
    const deduplicated: FilterClause[] = [];

    for (const clause of this.clauses) {
      const { field, operator, value } = clause;
      const rule = SUPPORTED_FILTER_RULES.find((r) => r.field === field);
      if (!rule) continue; // Reject unsupported filters

      const valKey =
        typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value);
      const uniqueKey = `${field}:${operator}:${valKey}`;

      if (!seen.has(uniqueKey)) {
        seen.add(uniqueKey);
        deduplicated.push(clause);
      }
    }

    return {
      clauses: deduplicated,
    };
  }

  /**
   * Value normalizer for strings, numbers, booleans, dates, arrays, and objects.
   */
  private normalize(value: any): any {
    if (value === undefined || value === null) return value;

    // 1. Normalize Boolean
    if (typeof value === 'boolean') {
      return value;
    }
    if (value === 'true' || value === 'TRUE') return true;
    if (value === 'false' || value === 'FALSE') return false;

    // 2. Normalize Array
    if (Array.isArray(value)) {
      return value.map((item) => this.normalize(item)).filter((i) => i !== undefined && i !== null);
    }

    // 3. Normalize Number
    if (typeof value === 'number') {
      return value;
    }
    const num = Number(value);
    if (!Number.isNaN(num) && typeof value === 'string' && value.trim() !== '') {
      return num;
    }

    // 4. Normalize Date / Range Object
    if (typeof value === 'object') {
      const normalizedObj: Record<string, any> = {};
      for (const [k, v] of Object.entries(value)) {
        normalizedObj[k] = this.normalize(v);
      }
      return normalizedObj;
    }

    // 5. Normalize String
    if (typeof value === 'string') {
      return value.trim();
    }

    return value;
  }
}
