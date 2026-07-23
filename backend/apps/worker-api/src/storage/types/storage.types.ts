export type AssetVisibility = 'public' | 'private';

export interface StorageAssetEntity {
  id: string;
  ownerId?: string | null;
  fileName: string;
  fileSize: number;
  mimeType: string;
  checksum: string;
  visibility: AssetVisibility;
  bucketName: string;
  storagePath: string;
  module?: string | null;
  platformId?: string | null;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SignedTokenEntity {
  id: string;
  assetId: string;
  token: string;
  expiresAt: string;
  createdAt: string;
}

export interface UploadAssetInput {
  fileName: string;
  mimeType: string;
  contentBuffer: Uint8Array | ArrayBuffer;
  ownerId?: string;
  visibility?: AssetVisibility;
  module?: string;
  platformId?: string;
  bucketName?: string;
}

export interface MoveAssetInput {
  assetId: string;
  newStoragePath: string;
}

export interface CopyAssetInput {
  assetId: string;
  targetStoragePath: string;
}
