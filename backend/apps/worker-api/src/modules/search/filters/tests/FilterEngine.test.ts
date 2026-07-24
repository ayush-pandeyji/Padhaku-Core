import { describe, expect, it } from 'vitest';
import { FilterBuilder } from '../FilterBuilder';
import { FilterValidator } from '../FilterValidator';
import { FilterConfiguration } from '../FilterConfiguration';
import { FilterEngine } from '../FilterEngine';
import { FilterFactory } from '../FilterFactory';
import { FilterOperator } from '../FilterOperator';
import type { FilterContext } from '../FilterContext';
import { Logger } from '../../../../lib/logger/logger.service';

describe('FilterEngine & Builder System', () => {
  it('FilterBuilder Normalizes values and merges filter definitions correctly', () => {
    const builder = FilterFactory.createBuilder();

    builder.add('platform', 'eq', '   PLAT_A  '); // String trim
    builder.add('semester', 'eq', '3'); // Number parse
    builder.add('tags', 'in', ['math  ', ' algebra  ']); // Array value normalizations
    builder.add('status', 'eq', 'TRUE'); // Boolean parse

    const definition = builder.build();

    expect(definition.clauses).toHaveLength(4);
    expect(definition.clauses[0].value).toBe('PLAT_A');
    expect(definition.clauses[1].value).toBe(3);
    expect(definition.clauses[2].value).toEqual(['math', 'algebra']);
    expect(definition.clauses[3].value).toBe(true);

    // Merge check
    const builder2 = FilterFactory.createBuilder();
    builder2.merge(definition);
    const mergedDef = builder2.build();
    expect(mergedDef.clauses).toHaveLength(4);
  });

  it('FilterBuilder rejects duplicate filters', () => {
    const builder = FilterFactory.createBuilder();
    builder.add('subject', 'eq', 'math');
    builder.add('subject', 'eq', 'math'); // Duplicate
    builder.add('subject', 'eq', 'science'); // Non-duplicate

    const definition = builder.build();
    expect(definition.clauses).toHaveLength(2);
    expect(definition.clauses[0].value).toBe('math');
    expect(definition.clauses[1].value).toBe('science');
  });

  it('FilterValidator enforces rules, types, and operator requirements', () => {
    const validator = FilterFactory.createValidator();
    const config = new FilterConfiguration();
    const context: FilterContext = {
      userId: 'usr_1',
      platform: 'plat_1',
      configuration: config,
    };

    // 1. Valid case
    const builder = FilterFactory.createBuilder();
    builder.add('subject', 'eq', 'Physics');
    const validResult = validator.validate(builder.build(), context);
    expect(validResult.isValid).toBe(true);

    // 2. Unknown filter check
    const builderInvalidField = FilterFactory.createBuilder();
    // Add raw unknown clause bypassing builder filtering
    const malformedDef = {
      clauses: [{ field: 'unknownField', operator: 'eq', value: 'Physics' }],
    };
    const invalidFieldResult = validator.validate(malformedDef, context);
    expect(invalidFieldResult.isValid).toBe(false);
    expect(invalidFieldResult.errors[0]).toContain('Unknown filter field');

    // 3. Unknown operator check
    const malformedOpDef = {
      clauses: [{ field: 'subject', operator: 'invalid_op', value: 'Physics' }],
    };
    const invalidOpResult = validator.validate(malformedOpDef, context);
    expect(invalidOpResult.isValid).toBe(false);
    expect(invalidOpResult.errors[0]).toContain('Unknown filter operator');

    // 4. Unsupported operator for field check
    const malformedComboDef = {
      clauses: [{ field: 'teacher', operator: 'between', value: 'Mr. Smith' }],
    };
    const invalidComboResult = validator.validate(malformedComboDef, context);
    expect(invalidComboResult.isValid).toBe(false);
    expect(invalidComboResult.errors[0]).toContain('is not supported for field');
  });

  it('FilterConfiguration disables filter fields dynamically', () => {
    const validator = FilterFactory.createValidator();
    // Disable language filter
    const config = new FilterConfiguration({
      ENABLE_LANGUAGE_FILTER: false,
    });
    const context: FilterContext = {
      userId: 'usr_1',
      platform: 'plat_1',
      configuration: config,
    };

    const builder = FilterFactory.createBuilder();
    builder.add('language', 'eq', 'en');

    const result = validator.validate(builder.build(), context);
    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toContain('is disabled by system configuration');
  });

  it('FilterValidator protects against large payloads', () => {
    const validator = FilterFactory.createValidator();
    const config = new FilterConfiguration();
    const context: FilterContext = {
      userId: 'usr_1',
      platform: 'plat_1',
      configuration: config,
    };

    // Create 60 clauses (limit is 50)
    const clauses = [];
    for (let i = 0; i < 60; i++) {
      clauses.push({ field: 'subject', operator: 'eq', value: `Subj_${i}` });
    }

    const result = validator.validate({ clauses }, context);
    expect(result.isValid).toBe(false);
    expect(result.errors[0]).toContain('Filter payload too large');
  });

  it('FilterEngine compiles and validates filter inputs correctly', () => {
    const engine = new FilterEngine();
    const filters = {
      entityType: 'note',
      platformId: 'plat_test',
      semester: 4,
      tags: ['calculus'],
    };

    const compiled = engine.buildFilters(filters);
    expect(compiled.contentType).toBe('note');
    expect(compiled.platform).toBe('plat_test');
    expect(compiled.semester).toBe(4);
    expect(compiled.tags).toEqual(['calculus']);
  });
});
