import { describe, expect, it } from 'vitest';
import {
  emailSchema,
  paginationSchema,
  slugSchema,
  uuidSchema,
} from '../../../src/validators/common.validators';

describe('Common Validators', () => {
  describe('uuidSchema', () => {
    it('should validate correct UUID v4 and v7', () => {
      const v4 = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';
      const v7 = '018f23a0-f5a0-71a0-8a70-8b9a0c1d2e3f';
      expect(uuidSchema.safeParse(v4).success).toBe(true);
      expect(uuidSchema.safeParse(v7).success).toBe(true);
    });

    it('should reject invalid UUID structures', () => {
      expect(uuidSchema.safeParse('invalid-uuid').success).toBe(false);
    });
  });

  describe('emailSchema', () => {
    it('should validate valid emails', () => {
      expect(emailSchema.safeParse('student@padhaku.app').success).toBe(true);
    });

    it('should reject invalid email structures', () => {
      expect(emailSchema.safeParse('student@').success).toBe(false);
      expect(emailSchema.safeParse('student.app').success).toBe(false);
    });
  });

  describe('paginationSchema', () => {
    it('should transform and parse correct string parameters', () => {
      const result = paginationSchema.safeParse({ page: '2', limit: '15' });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual({ page: 2, limit: 15 });
      }
    });

    it('should fall back to defaults for empty inputs', () => {
      const result = paginationSchema.safeParse({});
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data).toEqual({ page: 1, limit: 10 });
      }
    });

    it('should reject invalid page or limit values', () => {
      expect(paginationSchema.safeParse({ page: '0' }).success).toBe(false);
      expect(paginationSchema.safeParse({ limit: '150' }).success).toBe(false);
    });
  });

  describe('slugSchema', () => {
    it('should validate valid slugs', () => {
      expect(slugSchema.safeParse('valid-slug-123').success).toBe(true);
    });

    it('should reject invalid slug formats', () => {
      expect(slugSchema.safeParse('Invalid-Slug').success).toBe(false);
      expect(slugSchema.safeParse('invalid_slug').success).toBe(false);
      expect(slugSchema.safeParse('s').success).toBe(false); // under min length
    });
  });
});
