import { describe, expect, it } from 'vitest';
import {
  bulkFeatureFlagsSchema,
  createPlatformSchema,
  updatePlatformSchema,
} from '../../../src/platform/validators/platform.validators';

describe('Platform Core Validators', () => {
  describe('createPlatformSchema', () => {
    it('should validate compliant platform payload', () => {
      const payload = {
        name: 'Padhaku Juniors',
        slug: 'padhaku-juniors',
        description: 'K-12 Educational Portal',
        domainUrl: 'https://juniors.padhaku.app',
      };
      expect(createPlatformSchema.safeParse(payload).success).toBe(true);
    });

    it('should reject invalid slug syntax', () => {
      const payload = {
        name: 'Invalid Platform',
        slug: 'Invalid Slug!',
      };
      expect(createPlatformSchema.safeParse(payload).success).toBe(false);
    });
  });

  describe('updatePlatformSchema', () => {
    it('should validate partial platform updates', () => {
      const payload = {
        name: 'Updated Platform Name',
        isActive: false,
      };
      expect(updatePlatformSchema.safeParse(payload).success).toBe(true);
    });
  });

  describe('bulkFeatureFlagsSchema', () => {
    it('should validate feature flags bulk update payload', () => {
      const payload = {
        flags: [
          { flagKey: 'quiz', isEnabled: true },
          { flagKey: 'ai_tutor', isEnabled: false },
        ],
      };
      expect(bulkFeatureFlagsSchema.safeParse(payload).success).toBe(true);
    });

    it('should reject empty flags array', () => {
      expect(bulkFeatureFlagsSchema.safeParse({ flags: [] }).success).toBe(false);
    });
  });
});
