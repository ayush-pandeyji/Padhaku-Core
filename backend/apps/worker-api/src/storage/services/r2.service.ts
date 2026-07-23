export class R2StorageService {
  constructor(private bucket: R2Bucket) {}

  /**
   * Uploads an object into Cloudflare R2 bucket.
   */
  public async putObject(
    key: string,
    value: ArrayBuffer | Uint8Array | ReadableStream,
    contentType: string,
  ): Promise<R2Object> {
    return await this.bucket.put(key, value, {
      httpMetadata: {
        contentType,
        cacheControl: 'public, max-age=31536000, immutable',
      },
    });
  }

  /**
   * Retrieves an object from Cloudflare R2 bucket. Returns R2ObjectBody or null.
   */
  public async getObject(key: string): Promise<R2ObjectBody | null> {
    return await this.bucket.get(key);
  }

  /**
   * Deletes an object from Cloudflare R2 bucket.
   */
  public async deleteObject(key: string): Promise<void> {
    await this.bucket.delete(key);
  }

  /**
   * Duplicates an existing object in Cloudflare R2 to a new key path.
   */
  public async copyObject(sourceKey: string, destinationKey: string): Promise<R2Object | null> {
    const existing = await this.getObject(sourceKey);
    if (!existing) return null;

    return await this.bucket.put(destinationKey, existing.body, {
      httpMetadata: existing.httpMetadata,
    });
  }

  /**
   * Relocates an object to a new key path in Cloudflare R2 (copy then delete original).
   */
  public async moveObject(sourceKey: string, destinationKey: string): Promise<R2Object | null> {
    const copied = await this.copyObject(sourceKey, destinationKey);
    if (copied) {
      await this.deleteObject(sourceKey);
    }
    return copied;
  }
}
