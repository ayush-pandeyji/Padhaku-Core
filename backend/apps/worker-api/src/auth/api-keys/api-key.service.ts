export interface GeneratedApiKey {
  rawKey: string;
  keyHash: string;
  keyPrefix: string;
}

export class ApiKeyService {
  private static readonly PREFIX = 'pk_live_';

  /**
   * Generates a new cryptographically random API Key.
   * Returns the unhashed raw key (to show once to the user), the SHA-256 hash, and key prefix.
   */
  public async generateApiKey(): Promise<GeneratedApiKey> {
    const randomBytes = new Uint8Array(24);
    crypto.getRandomValues(randomBytes);

    const randomHex = Array.from(randomBytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');

    const rawKey = `${ApiKeyService.PREFIX}${randomHex}`;
    const keyPrefix = rawKey.substring(0, 12);
    const keyHash = await this.hashApiKey(rawKey);

    return {
      rawKey,
      keyHash,
      keyPrefix,
    };
  }

  /**
   * Hashes a raw API key using Web Crypto SHA-256 for secure database lookup.
   */
  public async hashApiKey(rawKey: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(rawKey);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  /**
   * Checks if a provided string matches the API key format syntax.
   */
  public isApiKeyFormat(key: string): boolean {
    return key.startsWith(ApiKeyService.PREFIX) && key.length === ApiKeyService.PREFIX.length + 48;
  }
}
