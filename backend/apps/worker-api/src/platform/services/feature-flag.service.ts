import type { FeatureFlagRepository } from '../repositories/feature-flag.repository';
import type { FeatureFlagEntity } from '../types/platform.types';

export class FeatureFlagService {
  constructor(private featureFlagRepository: FeatureFlagRepository) {}

  public async getFeatureFlags(platformId?: string): Promise<Record<string, boolean>> {
    const flags = await this.featureFlagRepository.findAllFeatureFlags(platformId);
    const map: Record<string, boolean> = {};
    for (const flag of flags) {
      map[flag.flagKey] = flag.isEnabled;
    }
    return map;
  }

  public async getFeatureFlagEntities(platformId?: string): Promise<FeatureFlagEntity[]> {
    return await this.featureFlagRepository.findAllFeatureFlags(platformId);
  }

  public async updateFeatureFlags(
    flags: Array<{ flagKey: string; isEnabled: boolean; platformId?: string }>,
  ): Promise<Record<string, boolean>> {
    await this.featureFlagRepository.bulkUpdateFeatureFlags(flags);
    return await this.getFeatureFlags();
  }
}
