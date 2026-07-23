import type { Context } from 'hono';
import type { ContentfulStatusCode } from 'hono/utils/http-status';
import type { ApiResponse, PaginatedApiResponse } from '../types/response.types';

/**
 * Sends a standardized success API response.
 */
export function sendSuccess<T>(
  c: Context,
  data: T,
  status: number = 200,
  meta?: Record<string, unknown>,
): Response {
  const body: ApiResponse<T> = {
    success: true,
    data,
  };

  if (meta) {
    body.meta = meta;
  }

  return c.json(body, status as ContentfulStatusCode);
}

/**
 * Sends a standardized paginated API response.
 * Automatically calculates totalPages.
 */
export function sendPaginated<T>(
  c: Context,
  data: T[],
  page: number,
  limit: number,
  total: number,
  status: number = 200,
  meta?: Record<string, unknown>,
): Response {
  const totalPages = limit > 0 ? Math.ceil(total / limit) : 0;

  const body: PaginatedApiResponse<T> = {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  };

  if (meta) {
    body.meta = meta;
  }

  return c.json(body, status as ContentfulStatusCode);
}
