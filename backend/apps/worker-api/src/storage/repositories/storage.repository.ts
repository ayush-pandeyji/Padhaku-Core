import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type {
  AssetVisibility,
  SignedTokenEntity,
  StorageAssetEntity,
} from '../types/storage.types';

export class StorageRepository extends BaseRepository<
  StorageAssetEntity,
  {
    fileName: string;
    fileSize: number;
    mimeType: string;
    checksum: string;
    storagePath: string;
    visibility?: AssetVisibility;
    bucketName?: string;
    ownerId?: string | null;
    module?: string | null;
    platformId?: string | null;
  },
  Partial<StorageAssetEntity>
> {
  constructor(db: D1Database) {
    super(db, 'storage_assets');
  }

  /**
   * Registers a new storage asset metadata entry.
   */
  public async createAsset(data: {
    fileName: string;
    fileSize: number;
    mimeType: string;
    checksum: string;
    storagePath: string;
    visibility?: AssetVisibility;
    bucketName?: string;
    ownerId?: string | null;
    module?: string | null;
    platformId?: string | null;
  }): Promise<StorageAssetEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const bucket = data.bucketName || 'padhaku-assets';
    const visibility = data.visibility || 'private';

    try {
      await this.db
        .prepare(
          `INSERT INTO storage_assets
           (id, owner_id, file_name, file_size, mime_type, checksum, visibility, bucket_name, storage_path, module, platform_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          data.ownerId || null,
          data.fileName,
          data.fileSize,
          data.mimeType,
          data.checksum,
          visibility,
          bucket,
          data.storagePath,
          data.module || null,
          data.platformId || null,
          now,
          now,
        )
        .run();

      const created = await this.findAssetById(id);
      if (!created) {
        throw new Error('Asset creation verification failed');
      }

      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to store asset metadata: ${error.message}`);
    }
  }

  /**
   * Finds an asset metadata entry by ID.
   */
  public async findAssetById(id: string): Promise<StorageAssetEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM storage_assets WHERE id = ? AND deleted_at IS NULL')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return this.mapRowToAsset(row);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to find asset '${id}': ${error.message}`);
    }
  }

  /**
   * Finds an existing asset by SHA-256 cryptographic checksum (for duplicate detection).
   */
  public async findAssetByChecksum(checksum: string): Promise<StorageAssetEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM storage_assets WHERE checksum = ? AND deleted_at IS NULL LIMIT 1')
        .bind(checksum)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return this.mapRowToAsset(row);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed duplicate checksum lookup: ${error.message}`);
    }
  }

  /**
   * Updates an asset's R2 storage key path (for move operations).
   */
  public async updateAssetPath(id: string, newPath: string): Promise<StorageAssetEntity | null> {
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare(
          'UPDATE storage_assets SET storage_path = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL',
        )
        .bind(newPath, now, id)
        .run();

      return await this.findAssetById(id);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed updating asset storage path: ${error.message}`);
    }
  }

  /**
   * Soft-deletes a storage asset metadata entry (`deleted_at = now()`).
   */
  public async softDeleteAsset(id: string): Promise<boolean> {
    const now = new Date().toISOString();
    try {
      const result = await this.db
        .prepare(
          'UPDATE storage_assets SET deleted_at = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL',
        )
        .bind(now, now, id)
        .run();

      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed soft-deleting asset '${id}': ${error.message}`);
    }
  }

  /**
   * Stores a presigned download access token entry.
   */
  public async createSignedToken(
    assetId: string,
    token: string,
    expiresAt: string,
  ): Promise<SignedTokenEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          'INSERT INTO storage_signed_tokens (id, asset_id, token, expires_at, created_at) VALUES (?, ?, ?, ?, ?)',
        )
        .bind(id, assetId, token, expiresAt, now)
        .run();

      return {
        id,
        assetId,
        token,
        expiresAt,
        createdAt: now,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed creating presigned token: ${error.message}`);
    }
  }

  /**
   * Finds an active presigned token entry by token string.
   */
  public async findSignedToken(token: string): Promise<SignedTokenEntity | null> {
    const now = new Date().toISOString();
    try {
      const row = await this.db
        .prepare('SELECT * FROM storage_signed_tokens WHERE token = ? AND expires_at > ?')
        .bind(token, now)
        .first<Record<string, unknown>>();

      if (!row) return null;

      return {
        id: row.id as string,
        assetId: row.asset_id as string,
        token: row.token as string,
        expiresAt: row.expires_at as string,
        createdAt: row.created_at as string,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed querying signed token: ${error.message}`);
    }
  }

  private mapRowToAsset(row: Record<string, unknown>): StorageAssetEntity {
    return {
      id: row.id as string,
      ownerId: (row.owner_id as string) || null,
      fileName: row.file_name as string,
      fileSize: Number(row.file_size),
      mimeType: row.mime_type as string,
      checksum: row.checksum as string,
      visibility: row.visibility as AssetVisibility,
      bucketName: row.bucket_name as string,
      storagePath: row.storage_path as string,
      module: (row.module as string) || null,
      platformId: (row.platform_id as string) || null,
      deletedAt: (row.deleted_at as string) || null,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
