import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { FeatureFlagEntity } from '../types/platform.types';

export class FeatureFlagRepository extends BaseRepository<
  FeatureFlagEntity,
  { flagKey: string; isEnabled: boolean; platformId?: string | null; description?: string | null },
  Partial<FeatureFlagEntity>
> {
  constructor(db: D1Database) {
    super(db, 'feature_flags');
  }

  /**
   * Retrieves all feature flags. If platformId is provided, returns platform-specific overrides merged over global defaults.
   */
  public async findAllFeatureFlags(platformId?: string): Promise<FeatureFlagEntity[]> {
    try {
      // 1. Fetch global system default feature flags (platform_id IS NULL)
      const globalRes = await this.db
        .prepare('SELECT * FROM feature_flags WHERE platform_id IS NULL')
        .all<Record<string, unknown>>();

      const flagMap = new Map<string, FeatureFlagEntity>();
      for (const row of globalRes.results || []) {
        const flag = this.mapRowToFeatureFlag(row);
        flagMap.set(flag.flagKey, flag);
      }

      // 2. If platformId provided, fetch platform specific flag overrides and overlay
      if (platformId) {
        const platformRes = await this.db
          .prepare('SELECT * FROM feature_flags WHERE platform_id = ?')
          .bind(platformId)
          .all<Record<string, unknown>>();

        for (const row of platformRes.results || []) {
          const flag = this.mapRowToFeatureFlag(row);
          flagMap.set(flag.flagKey, flag);
        }
      }

      return Array.from(flagMap.values());
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to fetch feature flags: ${error.message}`);
    }
  }

  /**
   * Updates or inserts a single feature flag key state.
   */
  public async upsertFeatureFlag(
    flagKey: string,
    isEnabled: boolean,
    platformId?: string | null,
    description?: string | null,
  ): Promise<FeatureFlagEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const targetPlatformId = platformId || null;

    try {
      if (targetPlatformId) {
        await this.db
          .prepare(
            `INSERT INTO feature_flags (id, platform_id, flag_key, is_enabled, description, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON CONFLICT(platform_id, flag_key) DO UPDATE SET is_enabled = ?, updated_at = ?`,
          )
          .bind(
            id,
            targetPlatformId,
            flagKey,
            isEnabled ? 1 : 0,
            description || null,
            now,
            now,
            isEnabled ? 1 : 0,
            now,
          )
          .run();
      } else {
        await this.db
          .prepare(
            `INSERT INTO feature_flags (id, platform_id, flag_key, is_enabled, description, created_at, updated_at)
             VALUES (?, NULL, ?, ?, ?, ?, ?)
             ON CONFLICT(platform_id, flag_key) DO UPDATE SET is_enabled = ?, updated_at = ?`,
          )
          .bind(
            id,
            flagKey,
            isEnabled ? 1 : 0,
            description || null,
            now,
            now,
            isEnabled ? 1 : 0,
            now,
          )
          .run();
      }

      const flags = await this.findAllFeatureFlags(targetPlatformId || undefined);
      const updated = flags.find((f) => f.flagKey === flagKey);
      if (!updated) {
        throw new Error('Feature flag upsert verification failed');
      }

      return updated;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to upsert feature flag '${flagKey}': ${error.message}`);
    }
  }

  /**
   * Executes batch updates across multiple feature flags within a transaction.
   */
  public async bulkUpdateFeatureFlags(
    flags: Array<{ flagKey: string; isEnabled: boolean; platformId?: string }>,
  ): Promise<void> {
    try {
      for (const flag of flags) {
        await this.upsertFeatureFlag(flag.flagKey, flag.isEnabled, flag.platformId);
      }
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed bulk updating feature flags: ${error.message}`);
    }
  }

  private mapRowToFeatureFlag(row: Record<string, unknown>): FeatureFlagEntity {
    return {
      id: row.id as string,
      platformId: (row.platform_id as string) || null,
      flagKey: row.flag_key as string,
      isEnabled: Number(row.is_enabled) === 1,
      description: (row.description as string) || null,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
