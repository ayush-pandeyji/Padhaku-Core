import { AuthenticationError, NotFoundError } from '../../types/errors.types';
import type { StorageRepository } from '../repositories/storage.repository';
import type { AssetVisibility, StorageAssetEntity, UploadAssetInput } from '../types/storage.types';
import { validateFileMetadata } from '../validators/storage.validators';
import type { R2StorageService } from './r2.service';
import type { SignedUrlService } from './signed-url.service';

export class StorageService {
  constructor(
    private storageRepository: StorageRepository,
    private r2Service: R2StorageService,
    private signedUrlService: SignedUrlService,
  ) {}

  /**
   * Calculates Web Crypto SHA-256 checksum hex string for content deduplication.
   */
  public async calculateChecksum(data: Uint8Array | ArrayBuffer): Promise<string> {
    const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  /**
   * Processes a single file upload with validation, SHA-256 deduplication, R2 storage & D1 metadata entry.
   */
  public async uploadAsset(input: UploadAssetInput): Promise<StorageAssetEntity> {
    const bytes =
      input.contentBuffer instanceof Uint8Array
        ? input.contentBuffer
        : new Uint8Array(input.contentBuffer);
    const fileSize = bytes.byteLength;

    // 1. File format & size validation
    validateFileMetadata(input.fileName, input.mimeType, fileSize);

    // 2. Cryptographic SHA-256 checksum calculation
    const checksum = await this.calculateChecksum(bytes);

    // 3. Deduplication check: return existing asset if identical checksum exists
    const existing = await this.storageRepository.findAssetByChecksum(checksum);
    if (existing) {
      return existing;
    }

    // 4. Determine target storage path in R2 bucket
    const datePrefix = new Date().toISOString().slice(0, 7); // e.g. "2026-07"
    const extension = input.fileName.includes('.') ? input.fileName.split('.').pop() : 'bin';
    const storagePath = `${input.module || 'assets'}/${datePrefix}/${crypto.randomUUID()}.${extension}`;

    // 5. Store physical file in Cloudflare R2
    await this.r2Service.putObject(storagePath, bytes, input.mimeType);

    // 6. Register asset metadata in D1
    return await this.storageRepository.createAsset({
      fileName: input.fileName,
      fileSize,
      mimeType: input.mimeType,
      checksum,
      storagePath,
      visibility: input.visibility || 'private',
      bucketName: input.bucketName || 'padhaku-assets',
      ownerId: input.ownerId,
      module: input.module,
      platformId: input.platformId,
    });
  }

  /**
   * Processes batch multiple files upload.
   */
  public async uploadMultipleAssets(inputs: UploadAssetInput[]): Promise<StorageAssetEntity[]> {
    const assets: StorageAssetEntity[] = [];
    for (const input of inputs) {
      const asset = await this.uploadAsset(input);
      assets.push(asset);
    }
    return assets;
  }

  /**
   * Retrieves storage asset metadata by ID.
   */
  public async getAssetMetadata(id: string): Promise<StorageAssetEntity> {
    const asset = await this.storageRepository.findAssetById(id);
    if (!asset) {
      throw new NotFoundError(`Storage asset '${id}' not found.`, 'ASSET_NOT_FOUND');
    }
    return asset;
  }

  /**
   * Deletes asset metadata and physical object from Cloudflare R2.
   */
  public async deleteAsset(id: string, requesterUserId?: string): Promise<void> {
    const asset = await this.getAssetMetadata(id);

    // Authorization check if ownerId exists
    if (asset.ownerId && requesterUserId && asset.ownerId !== requesterUserId) {
      throw new AuthenticationError(
        'You do not have permission to delete this asset.',
        'FORBIDDEN_ASSET_ACCESS',
        403,
      );
    }

    // Soft delete metadata in D1
    await this.storageRepository.softDeleteAsset(id);

    // Delete object from Cloudflare R2 bucket
    await this.r2Service.deleteObject(asset.storagePath);
  }

  /**
   * Generates a presigned download URL for private asset.
   */
  public async generatePresignedUrl(
    id: string,
    baseUrl: string,
    expiresInSeconds = 3600,
  ): Promise<{ signedUrl: string; expiresAt: string; token: string }> {
    await this.getAssetMetadata(id); // Ensure existence
    return await this.signedUrlService.generatePresignedUrl(id, baseUrl, expiresInSeconds);
  }

  /**
   * Streams file contents from R2 object store. Verifies access for private files.
   */
  public async streamAssetFile(
    id: string,
    token?: string,
  ): Promise<{ body: ReadableStream; mimeType: string; fileName: string }> {
    const asset = await this.getAssetMetadata(id);

    if (asset.visibility === 'private') {
      if (!token) {
        throw new AuthenticationError(
          'Presigned download token is required for private assets.',
          'MISSING_DOWNLOAD_TOKEN',
          401,
        );
      }
      const validToken = await this.signedUrlService.validateSignedToken(token);
      if (!validToken || validToken.assetId !== id) {
        throw new AuthenticationError(
          'Presigned download token is invalid or expired.',
          'INVALID_DOWNLOAD_TOKEN',
          401,
        );
      }
    }

    const r2Object = await this.r2Service.getObject(asset.storagePath);
    if (!r2Object || !r2Object.body) {
      throw new NotFoundError(
        `Physical file for asset '${id}' missing in R2 store.`,
        'R2_OBJECT_NOT_FOUND',
      );
    }

    return {
      body: r2Object.body,
      mimeType: asset.mimeType,
      fileName: asset.fileName,
    };
  }

  /**
   * Moves a file to a new R2 storage key path and updates metadata.
   */
  public async moveAsset(assetId: string, newStoragePath: string): Promise<StorageAssetEntity> {
    const asset = await this.getAssetMetadata(assetId);
    await this.r2Service.moveObject(asset.storagePath, newStoragePath);
    const updated = await this.storageRepository.updateAssetPath(assetId, newStoragePath);
    if (!updated) {
      throw new NotFoundError(
        `Failed updating asset storage path to '${newStoragePath}'.`,
        'MOVE_ASSET_FAILED',
      );
    }
    return updated;
  }

  /**
   * Duplicates a file to a new R2 storage key path and creates a new metadata entry.
   */
  public async copyAsset(assetId: string, targetStoragePath: string): Promise<StorageAssetEntity> {
    const asset = await this.getAssetMetadata(assetId);
    await this.r2Service.copyObject(asset.storagePath, targetStoragePath);

    return await this.storageRepository.createAsset({
      fileName: asset.fileName,
      fileSize: asset.fileSize,
      mimeType: asset.mimeType,
      checksum: asset.checksum,
      storagePath: targetStoragePath,
      visibility: asset.visibility,
      bucketName: asset.bucketName,
      ownerId: asset.ownerId,
      module: asset.module,
      platformId: asset.platformId,
    });
  }
}
