import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { SessionEntity } from '../types/auth.types';

export class SessionRepository extends BaseRepository<
  SessionEntity,
  {
    userId: string;
    refreshTokenHash: string;
    ipAddress?: string | null;
    userAgent?: string | null;
    deviceType?: string | null;
    expiresAt: string;
  },
  Partial<SessionEntity>
> {
  constructor(db: D1Database) {
    super(db, 'sessions');
  }

  /**
   * Creates a new active login session record.
   */
  public async createSession(data: {
    userId: string;
    refreshTokenHash: string;
    ipAddress?: string | null;
    userAgent?: string | null;
    deviceType?: string | null;
    expiresAt: string;
  }): Promise<SessionEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO sessions 
           (id, user_id, refresh_token_hash, ip_address, user_agent, device_type, is_revoked, expires_at, created_at, last_active_at)
           VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?)`,
        )
        .bind(
          id,
          data.userId,
          data.refreshTokenHash,
          data.ipAddress || null,
          data.userAgent || null,
          data.deviceType || 'unknown',
          data.expiresAt,
          now,
          now,
        )
        .run();

      const created = await this.findById(id);
      if (!created) {
        throw new Error('Session creation verification failed');
      }

      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to create login session: ${error.message}`);
    }
  }

  /**
   * Finds an active session matching user ID and hashed refresh token string.
   */
  public async findActiveSession(
    userId: string,
    refreshTokenHash: string,
  ): Promise<SessionEntity | null> {
    const now = new Date().toISOString();
    try {
      const row = await this.db
        .prepare(
          `SELECT * FROM sessions 
           WHERE user_id = ? AND refresh_token_hash = ? AND is_revoked = 0 AND expires_at > ?`,
        )
        .bind(userId, refreshTokenHash, now)
        .first<Record<string, unknown>>();

      if (!row) return null;

      return {
        id: row.id as string,
        userId: row.user_id as string,
        refreshTokenHash: row.refresh_token_hash as string,
        ipAddress: (row.ip_address as string) || null,
        userAgent: (row.user_agent as string) || null,
        deviceType: (row.device_type as string) || null,
        isRevoked: Number(row.is_revoked) === 1,
        expiresAt: row.expires_at as string,
        createdAt: row.created_at as string,
        lastActiveAt: row.last_active_at as string,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to query active session: ${error.message}`);
    }
  }

  /**
   * Fetches all active non-revoked sessions belonging to a specific user.
   */
  public async findActiveSessionsByUserId(userId: string): Promise<SessionEntity[]> {
    const now = new Date().toISOString();
    try {
      const { results } = await this.db
        .prepare(
          `SELECT * FROM sessions 
           WHERE user_id = ? AND is_revoked = 0 AND expires_at > ? 
           ORDER BY last_active_at DESC`,
        )
        .bind(userId, now)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        userId: row.user_id as string,
        refreshTokenHash: row.refresh_token_hash as string,
        ipAddress: (row.ip_address as string) || null,
        userAgent: (row.user_agent as string) || null,
        deviceType: (row.device_type as string) || null,
        isRevoked: Number(row.is_revoked) === 1,
        expiresAt: row.expires_at as string,
        createdAt: row.created_at as string,
        lastActiveAt: row.last_active_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to query user active sessions: ${error.message}`);
    }
  }

  /**
   * Marks a session as revoked (is_revoked = 1).
   */
  public async revokeSession(id: string, userId: string): Promise<boolean> {
    try {
      const result = await this.db
        .prepare('UPDATE sessions SET is_revoked = 1 WHERE id = ? AND user_id = ?')
        .bind(id, userId)
        .run();

      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to revoke session '${id}': ${error.message}`);
    }
  }

  /**
   * Updates last_active_at timestamp for an active session.
   */
  public async updateLastActive(id: string): Promise<void> {
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare('UPDATE sessions SET last_active_at = ? WHERE id = ?')
        .bind(now, id)
        .run();
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to update session activity: ${error.message}`);
    }
  }
}
