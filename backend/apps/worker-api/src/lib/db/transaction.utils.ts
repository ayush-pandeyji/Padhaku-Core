import { DatabaseError } from '../../types/errors.types';

/**
 * Atomic transaction wrapper for Cloudflare D1 databases.
 * Uses D1 batch statement execution to run all queries within a single transaction context.
 * Automatically rolls back and throws a DatabaseError if any statement fails.
 */
export async function executeTransaction<T = unknown>(
  db: D1Database,
  statements: D1PreparedStatement[],
): Promise<D1Result<T>[]> {
  if (statements.length === 0) {
    return [];
  }

  try {
    return (await db.batch(statements)) as D1Result<T>[];
  } catch (err) {
    const error = err as Error;
    throw new DatabaseError(`Batch transaction failed: ${error.message}`);
  }
}
