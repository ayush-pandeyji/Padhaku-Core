import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { ApiKeyEntity } from '../types/auth.types';

export class ApiKeyRepository extends BaseRepository<
  ApiKeyEntity,
  {
    userId: string;
    keyName: string;
    keyHash: string;
    keyPrefix: string;
    scopes?: string[] | null;
    expiresAt?: string | null;
  },
  Partial<ApiKeyEntity>
> {
  constructor(db: D1Database) {
    super(db, 'api_keys');
  }

  /**
   * Stores a newly generated API Key hash and prefix.
   */
  public async createApiKey(data: {
    userId: string;
    keyName: string;
    keyHash: string;
    keyPrefix: string;
    scopes?: string[] | null;
    expiresAt?: string | null;
  }): Promise<ApiKeyEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const scopesJson = data.scopes ? JSON.stringify(data.scopes) : null;

    try {
      await this.db
        .prepare(
          `INSERT INTO api_keys
           (id, user_id, key_name, key_hash, key_prefix, scopes, is_active, expires_at, created_at)
           VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)`,
        )
        .bind(
          id,
          data.userId,
          data.keyName,
          data.keyHash,
          data.keyPrefix,
          scopesJson,
          data.expiresAt || null,
          now,
        )
        .run();

      const created = await this.findById(id);
      if (!created) {
        throw new Error('API Key creation verification failed');
      }

      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to store API Key: ${error.message}`);
    }
  }

  /**
   * Finds an active API Key by its SHA-256 hash string.
   */
  public async findByKeyHash(keyHash: string): Promise<ApiKeyEntity | null> {
    const now = new Date().toISOString();
    try {
      const row = await this.db
        .prepare(
          `SELECT * FROM api_keys 
           WHERE key_hash = ? AND is_active = 1 AND (expires_at IS NULL OR expires_at > ?)`,
        )
        .bind(keyHash, now)
        .first<Record<string, unknown>>();

      if (!row) return null;

      return this.mapRowToApiKey(row);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to lookup API Key: ${error.message}`);
    }
  }

  /**
   * Retrieves all API keys created by a user.
   */
  public async findByUserId(userId: string): Promise<ApiKeyEntity[]> {
    try {
      const { results } = await this.db
        .prepare('SELECT * FROM api_keys WHERE user_id = ? ORDER BY created_at DESC')
        .bind(userId)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => this.mapRowToApiKey(row));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to query user API keys: ${error.message}`);
    }
  }

  /**
   * Revokes / deactivates an API Key by ID.
   */
  public async revokeApiKey(id: string, userId: string): Promise<boolean> {
    try {
      const result = await this.db
        .prepare('UPDATE api_keys SET is_active = 0 WHERE id = ? AND user_id = ?')
        .bind(id, userId)
        .run();

      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to revoke API key '${id}': ${error.message}`);
    }
  }

  /**
   * Updates last_used_at timestamp when an API key is successfully authenticated.
   */
  public async updateLastUsed(id: string): Promise<void> {
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare('UPDATE api_keys SET last_used_at = ? WHERE id = ?')
        .bind(now, id)
        .run();
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to update API key last used timestamp: ${error.message}`);
    }
  }

  private mapRowToApiKey(row: Record<string, unknown>): ApiKeyEntity {
    let scopes: string[] | null = null;
    if (typeof row.scopes === 'string' && row.scopes) {
      try {
        scopes = JSON.parse(row.scopes);
      } catch {
        scopes = null;
      }
    }

    return {
      id: row.id as string,
      userId: row.user_id as string,
      keyName: row.key_name as string,
      keyHash: row.key_hash as string,
      keyPrefix: row.key_prefix as string,
      scopes,
      isActive: Number(row.is_active) === 1,
      expiresAt: (row.expires_at as string) || null,
      lastUsedAt: (row.last_used_at as string) || null,
      createdAt: row.created_at as string,
    };
  }
}
