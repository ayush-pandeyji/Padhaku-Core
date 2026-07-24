/**
 * Standardized error payload returned by search API responses.
 */
export interface SearchErrorDTO {
  success: false;
  code: string;
  message: string;
  details?: unknown;
}
