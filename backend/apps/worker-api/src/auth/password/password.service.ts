/**
 * Enterprise Security Service for Web Crypto PBKDF2-HMAC-SHA256 Password Hashing.
 * Compliant with OWASP Password Storage Guidelines.
 * Generates 128-bit random salt and derives 256-bit hash using 100,000 iterations.
 */
export class PasswordService {
  private static readonly ALGORITHM = 'PBKDF2';
  private static readonly HASH_ALG = 'SHA-256';
  private static readonly ITERATIONS = 100000;
  private static readonly SALT_BYTES = 16;
  private static readonly HASH_BYTES = 32;

  /**
   * Hashes a raw plaintext password into a serialized PBKDF2 string.
   */
  public async hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const passwordBuffer = encoder.encode(password);

    // 1. Generate 16 bytes of cryptographically secure random salt
    const saltBuffer = new Uint8Array(PasswordService.SALT_BYTES);
    crypto.getRandomValues(saltBuffer);

    // 2. Import base password key
    const baseKey = await crypto.subtle.importKey(
      'raw',
      passwordBuffer,
      { name: PasswordService.ALGORITHM },
      false,
      ['deriveBits'],
    );

    // 3. Derive 256 bits (32 bytes) via PBKDF2
    const derivedBits = await crypto.subtle.deriveBits(
      {
        name: PasswordService.ALGORITHM,
        salt: saltBuffer,
        iterations: PasswordService.ITERATIONS,
        hash: PasswordService.HASH_ALG,
      },
      baseKey,
      PasswordService.HASH_BYTES * 8,
    );

    const saltHex = this.bufferToHex(saltBuffer);
    const hashHex = this.bufferToHex(new Uint8Array(derivedBits));

    // Serialized storage format: pbkdf2$sha256$100000$<salt_hex>$<hash_hex>
    return `pbkdf2$sha256$${PasswordService.ITERATIONS}$${saltHex}$${hashHex}`;
  }

  /**
   * Verifies a plaintext password against a stored serialized PBKDF2 hash.
   * Employs constant-time timing safe comparison.
   */
  public async verifyPassword(password: string, storedHashString: string): Promise<boolean> {
    try {
      const parts = storedHashString.split('$');
      if (parts.length !== 5 || parts[0] !== 'pbkdf2' || parts[1] !== 'sha256') {
        return false;
      }

      const iterations = Number.parseInt(parts[2], 10);
      const saltBuffer = this.hexToBuffer(parts[3]);
      const expectedHashBuffer = this.hexToBuffer(parts[4]);

      const encoder = new TextEncoder();
      const passwordBuffer = encoder.encode(password);

      const baseKey = await crypto.subtle.importKey(
        'raw',
        passwordBuffer,
        { name: PasswordService.ALGORITHM },
        false,
        ['deriveBits'],
      );

      const derivedBits = await crypto.subtle.deriveBits(
        {
          name: PasswordService.ALGORITHM,
          salt: saltBuffer,
          iterations,
          hash: PasswordService.HASH_ALG,
        },
        baseKey,
        expectedHashBuffer.length * 8,
      );

      const computedHashBuffer = new Uint8Array(derivedBits);
      return this.constantTimeCompare(computedHashBuffer, expectedHashBuffer);
    } catch {
      return false;
    }
  }

  /**
   * Constant-time byte comparison to prevent side-channel timing attacks.
   */
  private constantTimeCompare(a: Uint8Array, b: Uint8Array): boolean {
    if (a.length !== b.length) return false;
    let result = 0;
    for (let i = 0; i < a.length; i++) {
      result |= a[i] ^ b[i];
    }
    return result === 0;
  }

  private bufferToHex(buffer: Uint8Array): string {
    return Array.from(buffer)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  private hexToBuffer(hex: string): Uint8Array {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < hex.length; i += 2) {
      bytes[i / 2] = Number.parseInt(hex.substr(i, 2), 16);
    }
    return bytes;
  }
}
