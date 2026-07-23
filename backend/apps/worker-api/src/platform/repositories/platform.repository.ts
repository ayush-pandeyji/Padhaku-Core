import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { PlatformEntity, PlatformWithBranding } from '../types/platform.types';

export class PlatformRepository extends BaseRepository<
  PlatformEntity,
  { name: string; slug: string; description?: string | null; domainUrl?: string | null },
  Partial<PlatformEntity>
> {
  constructor(db: D1Database) {
    super(db, 'platforms');
  }

  /**
   * Retrieves all registered active platform tenants with branding.
   */
  public async findAllPlatforms(): Promise<PlatformWithBranding[]> {
    try {
      const { results } = await this.db
        .prepare('SELECT * FROM platforms WHERE is_active = 1 ORDER BY created_at ASC')
        .all<Record<string, unknown>>();

      const platforms: PlatformWithBranding[] = [];

      for (const row of results || []) {
        const platform = this.mapRowToPlatform(row);
        const branding = await this.findBrandingByPlatformId(platform.id);
        platforms.push({ ...platform, branding });
      }

      return platforms;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to fetch platforms list: ${error.message}`);
    }
  }

  /**
   * Finds a platform tenant by ID with branding details.
   */
  public async findPlatformById(id: string): Promise<PlatformWithBranding | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM platforms WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;

      const platform = this.mapRowToPlatform(row);
      const branding = await this.findBrandingByPlatformId(platform.id);
      return { ...platform, branding };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to find platform '${id}': ${error.message}`);
    }
  }

  /**
   * Finds a platform tenant by unique slug.
   */
  public async findPlatformBySlug(slug: string): Promise<PlatformWithBranding | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM platforms WHERE slug = ?')
        .bind(slug)
        .first<Record<string, unknown>>();

      if (!row) return null;

      const platform = this.mapRowToPlatform(row);
      const branding = await this.findBrandingByPlatformId(platform.id);
      return { ...platform, branding };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to find platform by slug '${slug}': ${error.message}`);
    }
  }

  /**
   * Creates a new platform tenant record.
   */
  public async createPlatform(data: {
    name: string;
    slug: string;
    description?: string | null;
    domainUrl?: string | null;
  }): Promise<PlatformEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO platforms (id, name, slug, description, domain_url, is_active, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, 1, ?, ?)`,
        )
        .bind(id, data.name, data.slug, data.description || null, data.domainUrl || null, now, now)
        .run();

      const created = await this.findById(id);
      if (!created) {
        throw new Error('Platform creation verification failed');
      }

      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to create platform: ${error.message}`);
    }
  }

  /**
   * Updates an existing platform tenant.
   */
  public async updatePlatform(
    id: string,
    data: {
      name?: string;
      description?: string | null;
      domainUrl?: string | null;
      isActive?: boolean;
    },
  ): Promise<PlatformEntity | null> {
    const now = new Date().toISOString();
    try {
      const updates: string[] = [];
      const values: unknown[] = [];

      if (data.name !== undefined) {
        updates.push('name = ?');
        values.push(data.name);
      }
      if (data.description !== undefined) {
        updates.push('description = ?');
        values.push(data.description);
      }
      if (data.domainUrl !== undefined) {
        updates.push('domain_url = ?');
        values.push(data.domainUrl);
      }
      if (data.isActive !== undefined) {
        updates.push('is_active = ?');
        values.push(data.isActive ? 1 : 0);
      }

      if (updates.length === 0) return await this.findById(id);

      updates.push('updated_at = ?');
      values.push(now);
      values.push(id);

      await this.db
        .prepare(`UPDATE platforms SET ${updates.join(', ')} WHERE id = ?`)
        .bind(...values)
        .run();

      return await this.findById(id);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to update platform '${id}': ${error.message}`);
    }
  }

  /**
   * Soft-deletes a platform tenant (is_active = 0).
   */
  public async deletePlatform(id: string): Promise<boolean> {
    const now = new Date().toISOString();
    try {
      const result = await this.db
        .prepare('UPDATE platforms SET is_active = 0, updated_at = ? WHERE id = ?')
        .bind(now, id)
        .run();

      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to delete platform '${id}': ${error.message}`);
    }
  }

  private async findBrandingByPlatformId(platformId: string) {
    const row = await this.db
      .prepare('SELECT * FROM platform_branding WHERE platform_id = ?')
      .bind(platformId)
      .first<Record<string, unknown>>();

    if (!row) return null;

    return {
      id: row.id as string,
      platformId: row.platform_id as string,
      logoUrl: (row.logo_url as string) || null,
      faviconUrl: (row.favicon_url as string) || null,
      primaryColor: (row.primary_color as string) || '#4F46E5',
      secondaryColor: (row.secondary_color as string) || '#06B6D4',
      themeMode: (row.theme_mode as 'light' | 'dark' | 'system') || 'system',
      customCss: (row.custom_css as string) || null,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }

  private mapRowToPlatform(row: Record<string, unknown>): PlatformEntity {
    return {
      id: row.id as string,
      name: row.name as string,
      slug: row.slug as string,
      description: (row.description as string) || null,
      domainUrl: (row.domain_url as string) || null,
      isActive: Number(row.is_active) === 1,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
