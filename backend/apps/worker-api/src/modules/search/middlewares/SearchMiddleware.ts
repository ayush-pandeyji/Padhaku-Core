import type { Context, Next } from 'hono';
import { SearchInvalidQueryError } from '../errors/SearchErrors';

/**
 * Validates or cleans query text input parameters.
 * Removes HTML tags, standard SQL comments/sequences, and trims trailing whitespace.
 */
export async function searchSanitizationMiddleware(c: Context, next: Next): Promise<void> {
  let queryText: string | undefined;

  if (c.req.method === 'GET') {
    queryText = c.req.query('q');
  } else if (c.req.method === 'POST') {
    try {
      const body = (await c.req.raw.clone().json()) as { query?: string };
      queryText = body.query;
    } catch {
      // Body parsing failed or empty, handled downstream
    }
  }

  if (queryText !== undefined) {
    let sanitized = queryText.trim();

    // 1. HTML tag stripping
    sanitized = sanitized.replace(/<[^>]*>/g, '');

    // 2. Remove standard SQL comment sequences to prevent injection/breakage (-- or /* */)
    sanitized = sanitized.replace(/--+/g, '');
    sanitized = sanitized.replace(/\/\*[\s\S]*?\*\//g, '');

    // 3. Escape single quotes for SQL safety in D1 patterns
    sanitized = sanitized.replace(/'/g, "''");

    // 4. Validate query length
    if (sanitized.length > 200) {
      throw new SearchInvalidQueryError('Search query exceeds maximum length of 200 characters.');
    }

    c.set('sanitizedQuery', sanitized);
  }

  await next();
}
