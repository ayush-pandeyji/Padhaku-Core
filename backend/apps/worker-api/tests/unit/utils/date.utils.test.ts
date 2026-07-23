import { describe, expect, it } from 'vitest';
import {
  getDateDifference,
  isValidIsoDateString,
  toUtcIsoString,
} from '../../../src/utils/date.utils';

describe('Date Utilities', () => {
  describe('isValidIsoDateString', () => {
    it('should validate correct ISO strings', () => {
      expect(isValidIsoDateString('2026-07-23T18:00:00Z')).toBe(true);
      expect(isValidIsoDateString('2026-07-23T18:00:00.123Z')).toBe(true);
    });

    it('should reject malformed or non-ISO strings', () => {
      expect(isValidIsoDateString('2026/07/23')).toBe(false);
      expect(isValidIsoDateString('not-a-date')).toBe(false);
      expect(isValidIsoDateString('')).toBe(false);
    });
  });

  describe('toUtcIsoString', () => {
    it('should convert valid inputs to UTC ISO string', () => {
      const date = new Date('2026-07-23T18:00:00Z');
      expect(toUtcIsoString(date)).toBe('2026-07-23T18:00:00.000Z');
      expect(toUtcIsoString('2026-07-23T18:00:00Z')).toBe('2026-07-23T18:00:00.000Z');
    });

    it('should return null for invalid inputs', () => {
      expect(toUtcIsoString('invalid-date')).toBeNull();
    });
  });

  describe('getDateDifference', () => {
    it('should compute correct difference in minutes', () => {
      const d1 = '2026-07-23T10:00:00Z';
      const d2 = '2026-07-23T10:15:00Z';
      expect(getDateDifference(d1, d2, 'minutes')).toBe(15);
    });

    it('should compute correct difference in hours and days', () => {
      const d1 = '2026-07-23T10:00:00Z';
      const d2 = '2026-07-24T12:00:00Z';
      expect(getDateDifference(d1, d2, 'hours')).toBe(26);
      expect(getDateDifference(d1, d2, 'days')).toBe(1);
    });

    it('should throw for invalid inputs', () => {
      expect(() => getDateDifference('invalid', 'invalid')).toThrow();
    });
  });
});
