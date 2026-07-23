import { describe, expect, it } from 'vitest';
import type { StorageRepository } from '../../../src/storage/repositories/storage.repository';
import type { R2StorageService } from '../../../src/storage/services/r2.service';
import type { SignedUrlService } from '../../../src/storage/services/signed-url.service';
import { StorageService } from '../../../src/storage/services/storage.service';
import type { StorageAssetEntity } from '../../../src/storage/types/storage.types';

describe('StorageService', () => {
  const mockAsset: StorageAssetEntity = {
    id: 'ast-100',
    ownerId: 'usr-1',
    fileName: 'lecture_notes.pdf',
    fileSize: 1024,
    mimeType: 'application/pdf',
    checksum: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    visibility: 'private',
    bucketName: 'padhaku-assets',
    storagePath: 'notes/2026-07/sample.pdf',
    createdAt: 'now',
    updatedAt: 'now',
  };

  const mockRepo = {
    findAssetByChecksum: async () => null,
    createAsset: async () => mockAsset,
    findAssetById: async (id: string) => (id === 'ast-100' ? mockAsset : null),
    softDeleteAsset: async () => true,
    updateAssetPath: async (_id: string, path: string) => ({ ...mockAsset, storagePath: path }),
  } as unknown as StorageRepository;

  const mockR2Service = {
    putObject: async () => {},
    deleteObject: async () => {},
    moveObject: async () => {},
    copyObject: async () => {},
  } as unknown as R2StorageService;

  const mockSignedUrlService = {
    generatePresignedUrl: async () => ({
      signedUrl: 'http://localhost/v1/storage/public/ast-100?token=abc',
      expiresAt: '2026-07-24T00:00:00Z',
      token: 'abc',
    }),
  } as unknown as SignedUrlService;

  const service = new StorageService(mockRepo, mockR2Service, mockSignedUrlService);

  it('should calculate Web Crypto SHA-256 checksum hex string', async () => {
    const encoder = new TextEncoder();
    const data = encoder.encode('Hello World Padhaku Storage');
    const checksum = await service.calculateChecksum(data);

    expect(checksum).toBeDefined();
    expect(checksum.length).toBe(64); // SHA-256 hex string length
  });

  it('should upload asset and return storage asset entity', async () => {
    const encoder = new TextEncoder();
    const buffer = encoder.encode('PDF Content Data');

    const asset = await service.uploadAsset({
      fileName: 'lecture_notes.pdf',
      mimeType: 'application/pdf',
      contentBuffer: buffer,
    });

    expect(asset.id).toBe('ast-100');
    expect(asset.fileName).toBe('lecture_notes.pdf');
  });

  it('should generate presigned download URL', async () => {
    const presigned = await service.generatePresignedUrl('ast-100', 'http://localhost');
    expect(presigned.token).toBe('abc');
    expect(presigned.signedUrl).toContain('http://localhost/v1/storage/public/ast-100?token=abc');
  });
});
