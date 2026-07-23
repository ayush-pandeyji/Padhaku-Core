import type { StorageRepository } from '../repositories/storage.repository';
import type { SignedTokenEntity } from '../types/storage.types';

export class SignedUrlService {
  constructor(private storageRepository: StorageRepository) {}

  /**
   * Generates a presigned download authorization token (valid for 1 hour by default).
   */
  public async generatePresignedUrl(
    assetId: string,
    baseUrl: string,
    expiresInSeconds = 3600,
  ): Promise<{ signedUrl: string; expiresAt: string; token: string }> {
    const randomBytes = new Uint8Array(24);
    crypto.getRandomValues(randomBytes);
    const token = Array.from(randomBytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    const expiresAt = new Date(Date.now() + expiresInSeconds * 1000).toISOString();

    await this.storageRepository.createSignedToken(assetId, token, expiresAt);

    const signedUrl = `${baseUrl}/v1/storage/public/${assetId}?token=${token}`;
    return { signedUrl, expiresAt, token };
  }

  /**
   * Validates an incoming presigned token. Returns SignedTokenEntity or null if invalid/expired.
   */
  public async validateSignedToken(token: string): Promise<SignedTokenEntity | null> {
    return await this.storageRepository.findSignedToken(token);
  }
}
