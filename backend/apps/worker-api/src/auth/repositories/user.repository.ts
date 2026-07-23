import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { UserEntity, UserWithPermissions } from '../types/auth.types';

export class UserRepository extends BaseRepository<
  UserEntity,
  { email: string; passwordHash: string; fullName: string; status?: string },
  Partial<UserEntity>
> {
  constructor(db: D1Database) {
    super(db, 'users');
  }

  /**
   * Fetches user profile along with aggregated roles and granular permission scopes by email address.
   */
  public async findByEmailWithPermissions(email: string): Promise<UserWithPermissions | null> {
    try {
      const userRow = await this.db
        .prepare('SELECT * FROM users WHERE email = ? AND deleted_at IS NULL')
        .bind(email)
        .first<Record<string, unknown>>();

      if (!userRow) return null;

      return await this.attachRolesAndPermissions(userRow);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to fetch user by email '${email}': ${error.message}`);
    }
  }

  /**
   * Fetches user profile along with aggregated roles and granular permission scopes by user ID.
   */
  public async findByIdWithPermissions(id: string): Promise<UserWithPermissions | null> {
    try {
      const userRow = await this.db
        .prepare('SELECT * FROM users WHERE id = ? AND deleted_at IS NULL')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!userRow) return null;

      return await this.attachRolesAndPermissions(userRow);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to fetch user by ID '${id}': ${error.message}`);
    }
  }

  /**
   * Creates a new user record and assigns default student/user role.
   */
  public async registerUser(data: {
    email: string;
    passwordHash: string;
    fullName: string;
  }): Promise<UserWithPermissions> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          'INSERT INTO users (id, email, password_hash, full_name, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        )
        .bind(id, data.email, data.passwordHash, data.fullName, 'active', now, now)
        .run();

      // Look up standard default role ('student' or 'user') ID
      const defaultRole = await this.db
        .prepare("SELECT id FROM roles WHERE slug IN ('student', 'user') LIMIT 1")
        .first<{ id: string }>();

      if (defaultRole) {
        await this.db
          .prepare('INSERT INTO user_roles (user_id, role_id) VALUES (?, ?)')
          .bind(id, defaultRole.id)
          .run();
      }

      const created = await this.findByIdWithPermissions(id);
      if (!created) {
        throw new Error('User creation verification failed');
      }

      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to register user '${data.email}': ${error.message}`);
    }
  }

  /**
   * Helper method joining roles and permissions for a user record.
   */
  private async attachRolesAndPermissions(
    userRow: Record<string, unknown>,
  ): Promise<UserWithPermissions> {
    const userId = userRow.id as string;

    // 1. Fetch user roles
    const rolesResult = await this.db
      .prepare(
        `SELECT r.slug FROM roles r
         JOIN user_roles ur ON r.id = ur.role_id
         WHERE ur.user_id = ?`,
      )
      .bind(userId)
      .all<{ slug: string }>();

    const roles = (rolesResult.results || []).map((r) => r.slug);

    // 2. Fetch granular permissions aggregated across all assigned roles
    const permsResult = await this.db
      .prepare(
        `SELECT DISTINCT p.slug FROM permissions p
         JOIN role_permissions rp ON p.id = rp.permission_id
         JOIN user_roles ur ON rp.role_id = ur.role_id
         WHERE ur.user_id = ?`,
      )
      .bind(userId)
      .all<{ slug: string }>();

    const permissions = (permsResult.results || []).map((p) => p.slug);

    return {
      id: userId,
      email: userRow.email as string,
      passwordHash: userRow.password_hash as string,
      fullName: userRow.full_name as string,
      status: userRow.status as UserEntity['status'],
      emailVerifiedAt: (userRow.email_verified_at as string) || null,
      deletedAt: (userRow.deleted_at as string) || null,
      createdAt: userRow.created_at as string,
      updatedAt: userRow.updated_at as string,
      roles,
      permissions,
    };
  }
}
