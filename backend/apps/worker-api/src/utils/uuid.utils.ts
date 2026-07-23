import { uuidRegex } from '../validators/common.validators';

/**
 * Validates if a string is a valid UUID structure.
 */
export function isValidUuid(id: string): boolean {
  return uuidRegex.test(id);
}

/**
 * Generates a secure, cryptographically random UUID v4.
 */
export function generateUuidV4(): string {
  return crypto.randomUUID();
}

/**
 * Generates a chronologically sortable UUID v7 using the Web Crypto API.
 * Uses 48 bits of current millisecond timestamp, followed by version 7 marker,
 * and 74 bits of cryptographically random salt.
 */
export function generateUuidV7(): string {
  const now = Date.now();
  const hexTime = now.toString(16).padStart(12, '0');

  const randomBytes = new Uint8Array(10);
  crypto.getRandomValues(randomBytes);

  // Set UUID version 7 in part 3: 0x7XXX
  const part3Val = ((randomBytes[0] << 8) | randomBytes[1]) & 0x0fff;
  const part3Hex = (part3Val | 0x7000).toString(16).padStart(4, '0');

  // Set UUID variant 2 (RFC 4122) in part 4: 0x8XXX to 0xBXXX
  const part4Val = (randomBytes[2] & 0x3f) | 0x80;
  const part4Hex =
    part4Val.toString(16).padStart(2, '0') + randomBytes[3].toString(16).padStart(2, '0');

  const part5Hex = Array.from(randomBytes.slice(4))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return [
    hexTime.substring(0, 8),
    hexTime.substring(8, 12),
    part3Hex,
    part4Hex.substring(0, 4),
    part5Hex.substring(0, 12),
  ].join('-');
}
