import { SearchFilterEngine } from './SearchFilterEngine';
import { FilterConfiguration } from './FilterConfiguration';
import type { FilterValidator } from './FilterValidator';
import type { FilterContext } from './FilterContext';
import { FilterFactory } from './FilterFactory';
import { Logger, type LoggerService } from '../../../lib/logger/logger.service';
import type { ISearchFilters } from '../interfaces/ISearchFilters';

/**
 * Enterprise Filter Engine transforming and validating search filter configurations.
 */
export class FilterEngine extends SearchFilterEngine {
  constructor(
    private readonly config: FilterConfiguration = new FilterConfiguration(),
    private readonly logger: LoggerService = Logger,
    private readonly validator: FilterValidator = FilterFactory.createValidator(),
  ) {
    super();
  }

  /**
   * Refined buildFilters method compiling and validating user search filters.
   * Resolves abstract filter options to standard, sanitized key-value mappings.
   */
  public override buildFilters(filters: ISearchFilters): Record<string, unknown> {
    if (!filters) return {};

    const builder = FilterFactory.createBuilder();

    // Map properties in ISearchFilters directly to our operators
    if (filters.entityType) {
      builder.add('contentType', 'eq', filters.entityType);
    }
    if (filters.entityTypes && filters.entityTypes.length > 0) {
      builder.add('contentType', 'in', filters.entityTypes);
    }
    if (filters.platformId) {
      builder.add('platform', 'eq', filters.platformId);
    }
    if (filters.subject) {
      builder.add('subject', 'eq', filters.subject);
    }
    if (filters.branch) {
      builder.add('branch', 'eq', filters.branch);
    }
    if (filters.semester !== undefined) {
      builder.add('semester', 'eq', filters.semester);
    }
    if (filters.status) {
      builder.add('status', 'eq', filters.status);
    }
    if (filters.visibility) {
      builder.add('visibility', 'eq', filters.visibility);
    }
    if (filters.tags && filters.tags.length > 0) {
      builder.add('tags', 'in', filters.tags);
    }
    if (filters.dateRange) {
      if (filters.dateRange.start || filters.dateRange.end) {
        builder.add('createdDate', 'between', filters.dateRange);
      }
    }
    if (filters.customFilters) {
      for (const [k, v] of Object.entries(filters.customFilters)) {
        builder.add(k, 'eq', v);
      }
    }

    const definition = builder.build();

    const context: FilterContext = {
      userId: 'system',
      platform: filters.platformId || 'platform_default',
      configuration: this.config,
    };

    // Validate
    const validationResult = this.validator.validate(definition, context);
    if (!validationResult.isValid) {
      this.logger.error('Filter validation failed', { errors: validationResult.errors });
      
      // Filter out invalid clauses to make it robust and prevent pipeline crashes
      const validClauses = definition.clauses.filter((clause) => {
        const subDef = { clauses: [clause] };
        return this.validator.validate(subDef, context).isValid;
      });
      definition.clauses = validClauses;
    }

    // Convert build results into standard key-value map for SearchRepository
    const resultRecord: Record<string, any> = {};
    for (const clause of definition.clauses) {
      resultRecord[clause.field] = clause.value;
    }

    // Retain original compatibility properties required by provider execution layers
    if (filters.entityTypes) {
      resultRecord.entityTypes = filters.entityTypes;
    }

    return resultRecord;
  }
}
