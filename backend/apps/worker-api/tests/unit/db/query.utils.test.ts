import { describe, expect, it } from 'vitest';
import {
  buildUpdateClause,
  buildWhereClause,
  toCamelCase,
  toSnakeCase,
} from '../../../src/lib/db/query.utils';

describe('Query Utilities', () => {
  describe('buildWhereClause', () => {
    it('should generate empty results for empty/missing filters', () => {
      expect(buildWhereClause()).toEqual({ sql: '', values: [] });
      expect(buildWhereClause({})).toEqual({ sql: '', values: [] });
    });

    it('should build simple equality clauses', () => {
      const filters = { name: 'Alice', age: 25, isActive: true };
      const { sql, values } = buildWhereClause(filters);
      expect(sql).toBe(' WHERE name = ? AND age = ? AND is_active = ?');
      expect(values).toEqual(['Alice', 25, 1]);
    });

    it('should handle IS NULL check', () => {
      const filters = { deletedAt: null };
      const { sql, values } = buildWhereClause(filters);
      expect(sql).toBe(' WHERE deleted_at IS NULL');
      expect(values).toEqual([]);
    });

    it('should handle array IN checks', () => {
      const filters = { roleId: ['role-1', 'role-2'] };
      const { sql, values } = buildWhereClause(filters);
      expect(sql).toBe(' WHERE role_id IN (?, ?)');
      expect(values).toEqual(['role-1', 'role-2']);
    });

    it('should handle empty array IN checks gracefully', () => {
      const filters = { roleId: [] };
      const { sql, values } = buildWhereClause(filters);
      expect(sql).toBe(' WHERE 1 = 0');
      expect(values).toEqual([]);
    });
  });

  describe('buildUpdateClause', () => {
    it('should throw if data object is empty', () => {
      expect(() => buildUpdateClause({})).toThrow();
    });

    it('should build simple SET assignments', () => {
      const updateData = { name: 'Bob', isActive: false, roleId: null };
      const { sql, values } = buildUpdateClause(updateData);
      expect(sql).toBe('name = ?, is_active = ?, role_id = ?');
      expect(values).toEqual(['Bob', 0, null]);
    });
  });

  describe('toCamelCase / toSnakeCase mapping', () => {
    it('should map snake_case rows to camelCase entities', () => {
      const row = { user_id: '123', first_name: 'John', is_active: 1 };
      expect(toCamelCase(row)).toEqual({ userId: '123', firstName: 'John', isActive: 1 });
    });

    it('should map camelCase entities to snake_case rows', () => {
      const entity = { userId: '123', firstName: 'John', isActive: true };
      expect(toSnakeCase(entity)).toEqual({ user_id: '123', first_name: 'John', is_active: 1 });
    });
  });
});
