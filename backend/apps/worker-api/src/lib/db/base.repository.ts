import { DatabaseError, NotFoundError } from '../../types/errors.types';
import { buildUpdateClause, buildWhereClause, toCamelCase, toSnakeCase } from './query.utils';

export interface FindAllOptions {
  filters?: Record<string, unknown>;
  orderBy?: string;
  orderDirection?: 'ASC' | 'DESC';
  limit?: number;
  offset?: number;
}

/**
 * Generic Base Repository for Cloudflare D1 (SQLite) operations.
 * Implements standard CRUD operations mapping camelCase domain inputs to snake_case table structures.
 */
export abstract class BaseRepository<
  T extends { id: string },
  TCreateInput extends Record<string, unknown>,
  TUpdateInput extends Record<string, unknown>,
> {
  constructor(
    protected readonly db: D1Database,
    protected readonly tableName: string,
  ) {}

  /**
   * Retrieves an entity by its Unique Identifier.
   */
  public async findById(id: string): Promise<T | null> {
    try {
      const row = await this.db
        .prepare(`SELECT * FROM ${this.tableName} WHERE id = ?`)
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return toCamelCase<T>(row);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(
        `Failed to find record in table '${this.tableName}' with ID '${id}': ${error.message}`,
      );
    }
  }

  /**
   * Retrieves a list of entities matching filtering, ordering, and pagination parameters.
   */
  public async findAll(options?: FindAllOptions): Promise<T[]> {
    try {
      const { sql: whereSql, values } = buildWhereClause(options?.filters);
      let querySql = `SELECT * FROM ${this.tableName}${whereSql}`;

      if (options?.orderBy) {
        const direction = options.orderDirection || 'ASC';
        // Sanitize column name to protect against SQL injections
        const cleanOrderBy = options.orderBy.replace(/[^a-zA-Z0-9_]/g, '');
        querySql += ` ORDER BY ${cleanOrderBy} ${direction}`;
      }

      if (options?.limit !== undefined) {
        querySql += ` LIMIT ${Number(options.limit)}`;
      }

      if (options?.offset !== undefined) {
        querySql += ` OFFSET ${Number(options.offset)}`;
      }

      const { results } = await this.db
        .prepare(querySql)
        .bind(...values)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => toCamelCase<T>(row));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(
        `Failed to retrieve records from table '${this.tableName}': ${error.message}`,
      );
    }
  }

  /**
   * Inserts a new record into the database table.
   */
  public async create(data: TCreateInput): Promise<T> {
    try {
      const dbRow = toSnakeCase<Record<string, unknown>>(data);
      if (!dbRow.id) {
        dbRow.id = crypto.randomUUID();
      }

      const columns = Object.keys(dbRow);
      const placeholders = columns.map(() => '?').join(', ');
      const sql = `INSERT INTO ${this.tableName} (${columns.join(', ')}) VALUES (${placeholders})`;

      await this.db
        .prepare(sql)
        .bind(...Object.values(dbRow))
        .run();

      const created = await this.findById(dbRow.id as string);
      if (!created) {
        throw new Error('Created record verification failed.');
      }
      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(
        `Failed to create record in table '${this.tableName}': ${error.message}`,
      );
    }
  }

  /**
   * Updates an existing record's fields based on its ID.
   */
  public async update(id: string, data: TUpdateInput): Promise<T> {
    try {
      const { sql: setSql, values } = buildUpdateClause(data);
      const sql = `UPDATE ${this.tableName} SET ${setSql} WHERE id = ?`;

      const result = await this.db
        .prepare(sql)
        .bind(...values, id)
        .run();

      if (result.meta.changes === 0) {
        throw new NotFoundError(`Record with ID '${id}' not found in table '${this.tableName}'.`);
      }

      const updated = await this.findById(id);
      if (!updated) {
        throw new Error('Updated record verification failed.');
      }
      return updated;
    } catch (err) {
      if (err instanceof NotFoundError) throw err;
      const error = err as Error;
      throw new DatabaseError(
        `Failed to update record in table '${this.tableName}' with ID '${id}': ${error.message}`,
      );
    }
  }

  /**
   * Deletes a record from the database table by its ID.
   */
  public async delete(id: string): Promise<boolean> {
    try {
      const result = await this.db
        .prepare(`DELETE FROM ${this.tableName} WHERE id = ?`)
        .bind(id)
        .run();

      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(
        `Failed to delete record in table '${this.tableName}' with ID '${id}': ${error.message}`,
      );
    }
  }

  /**
   * Counts the total number of records matching filter criteria.
   */
  public async count(filters?: Record<string, unknown>): Promise<number> {
    try {
      const { sql: whereSql, values } = buildWhereClause(filters);
      const sql = `SELECT COUNT(*) as count FROM ${this.tableName}${whereSql}`;

      const row = await this.db
        .prepare(sql)
        .bind(...values)
        .first<{ count: number }>();

      return row?.count || 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(
        `Failed to count records in table '${this.tableName}': ${error.message}`,
      );
    }
  }
}
