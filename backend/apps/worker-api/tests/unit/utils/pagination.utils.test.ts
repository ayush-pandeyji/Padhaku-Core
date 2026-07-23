import { describe, expect, it } from 'vitest';
import { buildPaginationMeta, getOffset } from '../../../src/utils/pagination.utils';

describe('Pagination Utilities', () => {
  describe('getOffset', () => {
    it('should compute offsets correctly', () => {
      expect(getOffset(1, 10)).toBe(0);
      expect(getOffset(2, 10)).toBe(10);
      expect(getOffset(5, 20)).toBe(80);
    });

    it('should fall back gracefully to minimum bounds', () => {
      expect(getOffset(0, 10)).toBe(0);
      expect(getOffset(-5, 10)).toBe(0);
    });
  });

  describe('buildPaginationMeta', () => {
    it('should build accurate metadata', () => {
      const meta = buildPaginationMeta(45, 2, 10);
      expect(meta).toEqual({
        page: 2,
        limit: 10,
        total: 45,
        totalPages: 5,
      });
    });

    it('should handle zero totals correctly', () => {
      const meta = buildPaginationMeta(0, 1, 10);
      expect(meta).toEqual({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
      });
    });
  });
});
