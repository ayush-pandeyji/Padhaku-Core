import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { OrganizationEntity } from '../types/platform.types';

export class OrganizationRepository extends BaseRepository<
  OrganizationEntity,
  { name: string; code: string; type?: string },
  Partial<OrganizationEntity>
> {
  constructor(db: D1Database) {
    super(db, 'organizations');
  }

  /**
   * Retrieves all active organizations.
   */
  public async findAllOrganizations(): Promise<OrganizationEntity[]> {
    try {
      const { results } = await this.db
        .prepare('SELECT * FROM organizations WHERE is_active = 1 ORDER BY name ASC')
        .all<Record<string, unknown>>();

      return (results || []).map((row) => this.mapRowToOrganization(row));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to fetch organizations: ${error.message}`);
    }
  }

  /**
   * Finds an organization by ID.
   */
  public async findOrganizationById(id: string): Promise<OrganizationEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM organizations WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return this.mapRowToOrganization(row);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to find organization '${id}': ${error.message}`);
    }
  }

  private mapRowToOrganization(row: Record<string, unknown>): OrganizationEntity {
    return {
      id: row.id as string,
      name: row.name as string,
      code: row.code as string,
      type: row.type as string,
      isActive: Number(row.is_active) === 1,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
