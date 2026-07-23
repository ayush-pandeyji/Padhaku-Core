/**
 * Verifies if a given string is a valid ISO 8601 UTC date string.
 */
export function isValidIsoDateString(val: string): boolean {
  if (!val) return false;
  // Basic ISO 8601 UTC pattern (e.g., 2026-07-23T18:00:00.000Z or 2026-07-23T18:00:00Z)
  const isoPattern = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
  if (!isoPattern.test(val)) return false;
  const d = new Date(val);
  return !Number.isNaN(d.getTime());
}

/**
 * Returns current timestamp formatted as ISO 8601 UTC.
 */
export function getCurrentUtcIsoString(): string {
  return new Date().toISOString();
}

/**
 * Safely converts a Date or date string to ISO 8601 UTC.
 * Returns null if input is invalid.
 */
export function toUtcIsoString(val: Date | string | number): string | null {
  try {
    const d = new Date(val);
    if (Number.isNaN(d.getTime())) return null;
    return d.toISOString();
  } catch {
    return null;
  }
}

/**
 * Calculates the difference between two dates in specific intervals.
 */
export function getDateDifference(
  start: Date | string,
  end: Date | string,
  unit: 'seconds' | 'minutes' | 'hours' | 'days' = 'minutes',
): number {
  const startTime = new Date(start).getTime();
  const endTime = new Date(end).getTime();

  if (Number.isNaN(startTime) || Number.isNaN(endTime)) {
    throw new Error('Invalid date provided to getDateDifference');
  }

  const diffMs = endTime - startTime;

  switch (unit) {
    case 'seconds':
      return Math.round(diffMs / 1000);
    case 'minutes':
      return Math.round(diffMs / (1000 * 60));
    case 'hours':
      return Math.round(diffMs / (1000 * 60 * 60));
    case 'days':
      return Math.round(diffMs / (1000 * 60 * 60 * 24));
    default:
      return diffMs;
  }
}
