import { describe, expect, it } from 'vitest';
import type { FeatureFlagRepository } from '../../../src/platform/repositories/feature-flag.repository';
import { FeatureFlagService } from '../../../src/platform/services/feature-flag.service';
import type { FeatureFlagEntity } from '../../../src/platform/types/platform.types';

describe('FeatureFlagService', () => {
  const mockFlags: FeatureFlagEntity[] = [
    { id: '1', flagKey: 'quiz', isEnabled: true, createdAt: 'now', updatedAt: 'now' },
    { id: '2', flagKey: 'ai_tutor', isEnabled: false, createdAt: 'now', updatedAt: 'now' },
  ];

  const mockRepo = {
    findAllFeatureFlags: async () => mockFlags,
    bulkUpdateFeatureFlags: async () => {},
  } as unknown as FeatureFlagRepository;

  const service = new FeatureFlagService(mockRepo);

  it('should return evaluate boolean key-value map', async () => {
    const flags = await service.getFeatureFlags();
    expect(flags).toEqual({
      quiz: true,
      ai_tutor: false,
    });
  });

  it('should retrieve full feature flag entities list', async () => {
    const entities = await service.getFeatureFlagEntities();
    expect(entities.length).toBe(2);
    expect(entities[0].flagKey).toBe('quiz');
  });
});
