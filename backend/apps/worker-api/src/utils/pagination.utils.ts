import type { PaginationMetadata } from '../types/response.types';

/**
 * Calculates the SQL offset based on page and limit.
 */
export function getOffset(page: number, limit: number): number {
  const p = Math.max(1, page);
  const l = Math.max(1, limit);
  return (p - 1) * l;
}

/**
 * Builds the pagination metadata structure.
 */
export function buildPaginationMeta(
  total: number,
  page: number,
  limit: number,
): PaginationMetadata {
  const p = Math.max(1, page);
  const l = Math.max(1, limit);
  const totalPages = l > 0 ? Math.ceil(total / l) : 0;

  return {
    page: p,
    limit: l,
    total,
    totalPages,
  };
}
