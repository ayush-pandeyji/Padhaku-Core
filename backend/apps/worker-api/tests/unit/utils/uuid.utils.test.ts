import { describe, expect, it } from 'vitest';
import { generateUuidV4, generateUuidV7, isValidUuid } from '../../../src/utils/uuid.utils';

describe('UUID Utilities', () => {
  describe('isValidUuid', () => {
    it('should identify valid UUIDs', () => {
      const v4 = 'f47ac10b-58cc-4372-a567-0e02b2c3d479';
      const v7 = '018f23a0-f5a0-71a0-8a70-8b9a0c1d2e3f';
      expect(isValidUuid(v4)).toBe(true);
      expect(isValidUuid(v7)).toBe(true);
    });

    it('should reject invalid UUIDs', () => {
      expect(isValidUuid('invalid-uuid')).toBe(false);
      expect(isValidUuid('g47ac10b-58cc-4372-a567-0e02b2c3d479')).toBe(false);
    });
  });

  describe('generateUuidV4', () => {
    it('should generate a valid UUID v4', () => {
      const uuid = generateUuidV4();
      expect(isValidUuid(uuid)).toBe(true);
    });
  });

  describe('generateUuidV7', () => {
    it('should generate a valid UUID v7', () => {
      const uuid = generateUuidV7();
      expect(isValidUuid(uuid)).toBe(true);
      // The 15th character (first of the 3rd block) in a UUID v7 must be '7'
      expect(uuid.charAt(14)).toBe('7');
    });

    it('should generate chronologically increasing values', async () => {
      const id1 = generateUuidV7();
      // Sleep slightly to guarantee clock tick if needed (though v7 is millisecond based,
      // it should be monotonic or equal, but let's wait 2ms)
      await new Promise((resolve) => setTimeout(resolve, 2));
      const id2 = generateUuidV7();

      // Lexicographically compared, id2 should be greater than id1
      expect(id2 > id1).toBe(true);
    });
  });
});
