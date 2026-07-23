/**
 * Safely constructs a SQLite WHERE clause and matching values array from a filters object.
 * Maps CamelCase keys to snake_case columns.
 */
export function buildWhereClause(filters?: Record<string, unknown>): {
  sql: string;
  values: unknown[];
} {
  if (!filters || Object.keys(filters).length === 0) {
    return { sql: '', values: [] };
  }

  const clauses: string[] = [];
  const values: unknown[] = [];

  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined) continue;

    // Convert camelCase key to snake_case column
    const columnName = key.replace(/([A-Z])/g, '_$1').toLowerCase();

    if (value === null) {
      clauses.push(`${columnName} IS NULL`);
    } else if (Array.isArray(value)) {
      if (value.length === 0) {
        clauses.push('1 = 0'); // Empty IN clause evaluates to false
      } else {
        const placeholders = value.map(() => '?').join(', ');
        clauses.push(`${columnName} IN (${placeholders})`);
        values.push(...value);
      }
    } else {
      clauses.push(`${columnName} = ?`);
      values.push(typeof value === 'boolean' ? (value ? 1 : 0) : value);
    }
  }

  if (clauses.length === 0) {
    return { sql: '', values: [] };
  }

  return {
    sql: ` WHERE ${clauses.join(' AND ')}`,
    values,
  };
}

/**
 * Safely constructs a SQLite UPDATE clause (SET field1 = ?, field2 = ?) and values array.
 * Maps CamelCase keys to snake_case columns.
 */
export function buildUpdateClause(data: Record<string, unknown>): {
  sql: string;
  values: unknown[];
} {
  const clauses: string[] = [];
  const values: unknown[] = [];

  for (const [key, value] of Object.entries(data)) {
    if (value === undefined) continue;

    // Convert camelCase key to snake_case column
    const columnName = key.replace(/([A-Z])/g, '_$1').toLowerCase();
    clauses.push(`${columnName} = ?`);
    values.push(value === null ? null : typeof value === 'boolean' ? (value ? 1 : 0) : value);
  }

  if (clauses.length === 0) {
    throw new Error('No columns provided for update operation.');
  }

  return {
    sql: clauses.join(', '),
    values,
  };
}

/**
 * Converts a snake_case database row object to a camelCase domain entity.
 */
export function toCamelCase<T extends Record<string, unknown>>(row: Record<string, unknown>): T {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    const camelKey = key.replace(/_([a-z])/g, (_, char) => char.toUpperCase());
    // Convert numbers/booleans if needed (SQLite booleans are 0 or 1)
    result[camelKey] = value;
  }
  return result as T;
}

/**
 * Converts a camelCase object to a snake_case database row format.
 */
export function toSnakeCase<T extends Record<string, unknown>>(entity: Record<string, unknown>): T {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(entity)) {
    const snakeKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
    result[snakeKey] = typeof value === 'boolean' ? (value ? 1 : 0) : value;
  }
  return result as T;
}
