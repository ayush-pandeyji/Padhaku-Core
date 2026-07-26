import type { ISearchProvider } from '../interfaces/ISearchProvider';
import type { ISearchQuery } from '../interfaces/ISearchQuery';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { ISearchSuggestion } from '../interfaces/ISearchSuggestion';
import type { ISearchIndex } from '../interfaces/ISearchIndex';
import type { SearchDocument } from '../models/SearchDocument';
import type { RecentSearchDTO } from '../dto/RecentSearchDTO';
import type { TrendingSearchDTO } from '../dto/TrendingSearchDTO';
import { Logger } from '../../../lib/logger/logger.service';
import { SearchDatabaseUnavailableError, SearchError } from '../errors/SearchErrors';

/**
 * Enterprise Cloudflare D1 Full-Text & Relational Search Provider.
 * Communicates directly with D1 SQLite using prepared statements and batch operations.
 */
export class D1SearchProvider implements ISearchProvider {
  public readonly name = 'd1';

  constructor(private readonly db?: D1Database) {}

  private get database(): D1Database {
    if (!this.db) {
      throw new SearchDatabaseUnavailableError('D1 Database binding is missing or null');
    }
    return this.db;
  }

  public async search(query: ISearchQuery): Promise<ISearchResult[]> {
    const startTime = Date.now();
    try {
      const sqlParts: string[] = ['WHERE deleted_at IS NULL'];
      const params: unknown[] = [];

      if (query.term && query.term.trim().length > 0) {
        sqlParts.push(
          '(title LIKE ? OR description LIKE ? OR searchable_content LIKE ? OR keywords LIKE ?)',
        );
        const searchPattern = `%${query.term.trim()}%`;
        params.push(searchPattern, searchPattern, searchPattern, searchPattern);
      }

      if (query.filters) {
        if (query.filters.entityType) {
          sqlParts.push('entity_type = ?');
          params.push(query.filters.entityType);
        }
        if (query.filters.platformId) {
          sqlParts.push('platform_id = ?');
          params.push(query.filters.platformId);
        }
        if (query.filters.subject) {
          sqlParts.push('subject = ?');
          params.push(query.filters.subject);
        }
        if (query.filters.branch) {
          sqlParts.push('branch = ?');
          params.push(query.filters.branch);
        }
        if (query.filters.semester) {
          sqlParts.push('semester = ?');
          params.push(query.filters.semester);
        }
        if (query.filters.status) {
          sqlParts.push('status = ?');
          params.push(query.filters.status);
        }
        if (query.filters.visibility) {
          sqlParts.push('visibility = ?');
          params.push(query.filters.visibility);
        }
      }

      const limit = query.options?.limit || 20;
      const offset = query.options?.offset || 0;

      const sql = `SELECT * FROM search_index ${sqlParts.join(' AND ')} ORDER BY popularity_score DESC, created_at DESC LIMIT ? OFFSET ?`;
      params.push(limit, offset);

      const stmt = this.database.prepare(sql).bind(...params);
      const { results } = await stmt.all<Record<string, unknown>>();

      const executionTimeMs = Date.now() - startTime;
      Logger.info('D1SearchProvider.search executed', {
        provider: this.name,
        resultCount: results ? results.length : 0,
        executionTimeMs,
      });

      if (!results) return [];

      return results.map((row) => ({
        id: String(row.id),
        entityType: String(row.entity_type),
        title: String(row.title),
        description: String(row.description || ''),
        score: Number(row.popularity_score || 1.0),
        payload: {
          entityId: row.entity_id,
          platformId: row.platform_id,
          subject: row.subject,
          branch: row.branch,
          semester: row.semester,
          language: row.language,
          tags: row.tags ? JSON.parse(String(row.tags)) : [],
          status: row.status,
          visibility: row.visibility,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        },
      }));
    } catch (err) {
      if (err instanceof SearchDatabaseUnavailableError) throw err;
      const error = err as Error;
      Logger.error('D1SearchProvider.search failed', { error: error.message });
      throw new SearchError(`D1 search execution failed: ${error.message}`);
    }
  }

  public async index(document: SearchDocument): Promise<void> {
    const startTime = Date.now();
    try {
      const sql = `INSERT OR REPLACE INTO search_index (
        id, entity_type, entity_id, platform_id, title, description, keywords,
        searchable_content, subject, branch, semester, language, tags, visibility,
        status, author_id, popularity_score, created_at, updated_at, deleted_at, search_version, vector_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

      const tagsJson = document.tags ? JSON.stringify(document.tags) : null;
      const keywordsStr = document.keywords ? document.keywords.join(' ') : null;

      await this.database
        .prepare(sql)
        .bind(
          document.id,
          document.entityType,
          document.entityId,
          document.platformId,
          document.title,
          document.summary || document.description || null,
          keywordsStr,
          document.searchableContent || `${document.title} ${document.content}`,
          document.subject || null,
          document.branch || null,
          document.semester || null,
          document.language || 'en',
          tagsJson,
          document.visibility || 'public',
          document.status || 'active',
          document.authorId || null,
          document.popularityScore || 0.0,
          document.createdAt,
          document.updatedAt,
          document.deletedAt || null,
          document.searchVersion || 1,
          document.vectorId || null,
        )
        .run();

      if (document.title) {
        const keyword = document.title.trim().toLowerCase();
        await this.database
          .prepare(
            `INSERT INTO search_keywords (id, keyword, search_count, daily_count, weekly_count, monthly_count, last_searched_at, created_at)
             VALUES (?, ?, 1, 1, 1, 1, ?, ?)
             ON CONFLICT(keyword) DO UPDATE SET search_count = search_count + 1, last_searched_at = excluded.last_searched_at`,
          )
          .bind(`kw_${document.id}`, keyword, document.updatedAt, document.createdAt)
          .run();
      }

      Logger.info('D1SearchProvider.index document indexed', {
        provider: this.name,
        documentId: document.id,
        executionTimeMs: Date.now() - startTime,
      });
    } catch (err) {
      if (err instanceof SearchDatabaseUnavailableError) throw err;
      const error = err as Error;
      Logger.error('D1SearchProvider.index failed', { error: error.message });
      throw new SearchError(`D1 document indexing failed: ${error.message}`);
    }
  }

  public async update(id: string, document: Partial<SearchDocument>): Promise<void> {
    const startTime = Date.now();
    try {
      const updates: string[] = ['updated_at = ?'];
      const params: unknown[] = [document.updatedAt || new Date().toISOString()];

      if (document.title !== undefined) {
        updates.push('title = ?');
        params.push(document.title);
      }
      if (document.summary !== undefined || document.description !== undefined) {
        updates.push('description = ?');
        params.push(document.summary || document.description);
      }
      if (document.content !== undefined || document.searchableContent !== undefined) {
        updates.push('searchable_content = ?');
        params.push(document.searchableContent || document.content);
      }
      if (document.popularityScore !== undefined) {
        updates.push('popularity_score = ?');
        params.push(document.popularityScore);
      }
      if (document.status !== undefined) {
        updates.push('status = ?');
        params.push(document.status);
      }
      if (document.visibility !== undefined) {
        updates.push('visibility = ?');
        params.push(document.visibility);
      }

      params.push(id);

      const sql = `UPDATE search_index SET ${updates.join(', ')} WHERE id = ?`;
      await this.database
        .prepare(sql)
        .bind(...params)
        .run();

      Logger.info('D1SearchProvider.update completed', {
        provider: this.name,
        id,
        executionTimeMs: Date.now() - startTime,
      });
    } catch (err) {
      if (err instanceof SearchDatabaseUnavailableError) throw err;
      const error = err as Error;
      Logger.error('D1SearchProvider.update failed', { error: error.message });
      throw new SearchError(`D1 document update failed: ${error.message}`);
    }
  }

  public async delete(id: string): Promise<void> {
    const startTime = Date.now();
    try {
      const now = new Date().toISOString();
      await this.database
        .prepare('UPDATE search_index SET deleted_at = ?, updated_at = ? WHERE id = ?')
        .bind(now, now, id)
        .run();

      Logger.info('D1SearchProvider.delete completed (soft-delete)', {
        provider: this.name,
        id,
        executionTimeMs: Date.now() - startTime,
      });
    } catch (err) {
      if (err instanceof SearchDatabaseUnavailableError) throw err;
      const error = err as Error;
      Logger.error('D1SearchProvider.delete failed', { error: error.message });
      throw new SearchError(`D1 document delete failed: ${error.message}`);
    }
  }

  public async bulkIndex(documents: SearchDocument[]): Promise<void> {
    if (!documents || documents.length === 0) return;
    const startTime = Date.now();

    try {
      const batchSize = 50;
      const sql = `INSERT OR REPLACE INTO search_index (
        id, entity_type, entity_id, platform_id, title, description, keywords,
        searchable_content, subject, branch, semester, language, tags, visibility,
        status, author_id, popularity_score, created_at, updated_at, deleted_at, search_version, vector_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;

      for (let i = 0; i < documents.length; i += batchSize) {
        const chunk = documents.slice(i, i + batchSize);
        const statements = chunk.map((doc) =>
          this.database
            .prepare(sql)
            .bind(
              doc.id,
              doc.entityType,
              doc.entityId,
              doc.platformId,
              doc.title,
              doc.summary || doc.description || null,
              doc.keywords ? doc.keywords.join(' ') : null,
              doc.searchableContent || `${doc.title} ${doc.content}`,
              doc.subject || null,
              doc.branch || null,
              doc.semester || null,
              doc.language || 'en',
              doc.tags ? JSON.stringify(doc.tags) : null,
              doc.visibility || 'public',
              doc.status || 'active',
              doc.authorId || null,
              doc.popularityScore || 0.0,
              doc.createdAt,
              doc.updatedAt,
              doc.deletedAt || null,
              doc.searchVersion || 1,
              doc.vectorId || null,
            ),
        );

        await this.database.batch(statements);
      }

      Logger.info('D1SearchProvider.bulkIndex completed', {
        provider: this.name,
        totalDocuments: documents.length,
        executionTimeMs: Date.now() - startTime,
      });
    } catch (err) {
      if (err instanceof SearchDatabaseUnavailableError) throw err;
      const error = err as Error;
      Logger.error('D1SearchProvider.bulkIndex failed', { error: error.message });
      throw new SearchError(`D1 bulk indexing failed: ${error.message}`);
    }
  }

  public async bulkDelete(ids: string[]): Promise<void> {
    if (!ids || ids.length === 0) return;
    const startTime = Date.now();

    try {
      const now = new Date().toISOString();
      const batchSize = 50;
      const sql = 'UPDATE search_index SET deleted_at = ?, updated_at = ? WHERE id = ?';

      for (let i = 0; i < ids.length; i += batchSize) {
        const chunk = ids.slice(i, i + batchSize);
        const statements = chunk.map((id) => this.database.prepare(sql).bind(now, now, id));
        await this.database.batch(statements);
      }

      Logger.info('D1SearchProvider.bulkDelete completed', {
        provider: this.name,
        totalIds: ids.length,
        executionTimeMs: Date.now() - startTime,
      });
    } catch (err) {
      if (err instanceof SearchDatabaseUnavailableError) throw err;
      const error = err as Error;
      Logger.error('D1SearchProvider.bulkDelete failed', { error: error.message });
      throw new SearchError(`D1 bulk delete failed: ${error.message}`);
    }
  }

  public async suggest(term: string): Promise<ISearchSuggestion[]> {
    const startTime = Date.now();
    try {
      const sql =
        'SELECT keyword, search_count FROM search_keywords WHERE keyword LIKE ? ORDER BY search_count DESC LIMIT 10';
      const stmt = this.database.prepare(sql).bind(`%${term.trim().toLowerCase()}%`);
      const { results } = await stmt.all<Record<string, unknown>>();

      Logger.info('D1SearchProvider.suggest executed', {
        provider: this.name,
        term,
        resultCount: results ? results.length : 0,
        executionTimeMs: Date.now() - startTime,
      });

      if (!results) return [];

      return results.map((row) => ({
        text: String(row.keyword),
        score: Number(row.search_count || 1),
      }));
    } catch (err) {
      if (err instanceof SearchDatabaseUnavailableError) throw err;
      const error = err as Error;
      Logger.error('D1SearchProvider.suggest failed', { error: error.message });
      throw new SearchError(`D1 suggest query failed: ${error.message}`);
    }
  }

  public async recent(userId: string, limit = 5): Promise<RecentSearchDTO[]> {
    try {
      const sql =
        'SELECT DISTINCT query, MAX(created_at) as created_at FROM search_query_logs WHERE user_id = ? GROUP BY query ORDER BY created_at DESC LIMIT ?';
      const { results } = await this.database
        .prepare(sql)
        .bind(userId, limit)
        .all<Record<string, unknown>>();

      if (!results) return [];

      return results.map((row) => ({
        query: String(row.query),
        searchedAt: String(row.created_at),
      }));
    } catch (err) {
      if (err instanceof SearchDatabaseUnavailableError) throw err;
      const error = err as Error;
      Logger.error('D1SearchProvider.recent failed', { error: error.message, userId });
      throw new SearchError(`D1 recent query failed: ${error.message}`);
    }
  }

  public async trending(limit = 5): Promise<TrendingSearchDTO[]> {
    try {
      const sql =
        'SELECT keyword, search_count, daily_count FROM search_keywords ORDER BY daily_count DESC, search_count DESC LIMIT ?';
      const { results } = await this.database
        .prepare(sql)
        .bind(limit)
        .all<Record<string, unknown>>();

      if (!results) return [];

      return results.map((row) => ({
        query: String(row.keyword),
        score: Number(row.daily_count || row.search_count || 1),
      }));
    } catch (err) {
      if (err instanceof SearchDatabaseUnavailableError) throw err;
      const error = err as Error;
      Logger.error('D1SearchProvider.trending failed', { error: error.message });
      throw new SearchError(`D1 trending query failed: ${error.message}`);
    }
  }

  public async healthCheck(): Promise<boolean> {
    try {
      if (!this.db) return false;
      const { results } = await this.db.prepare('SELECT 1 as healthy').all();
      return results !== undefined && results.length > 0;
    } catch {
      return false;
    }
  }

  public async rebuild(): Promise<void> {
    try {
      Logger.info('D1SearchProvider.rebuild triggered', { provider: this.name });
      await this.database.prepare('SELECT COUNT(*) FROM search_index').all();
    } catch (err) {
      if (err instanceof SearchDatabaseUnavailableError) throw err;
      const error = err as Error;
      throw new SearchError(`D1 index rebuild check failed: ${error.message}`);
    }
  }

  public async indexDocument(
    indexName: string,
    documentId: string,
    data: Record<string, unknown>,
  ): Promise<void> {
    const doc: SearchDocument = {
      id: documentId,
      entityType: indexName,
      entityId: documentId,
      platformId: String(data.platformId || 'platform_default'),
      title: String(data.title || ''),
      content: String(data.content || ''),
      searchableContent: String(data.content || ''),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await this.index(doc);
  }

  public async deleteDocument(_indexName: string, documentId: string): Promise<void> {
    await this.delete(documentId);
  }

  public async getIndexInfo(indexName: string): Promise<ISearchIndex | null> {
    try {
      const { results } = await this.database
        .prepare(
          'SELECT COUNT(*) as document_count FROM search_index WHERE entity_type = ? AND deleted_at IS NULL',
        )
        .bind(indexName)
        .all<{ document_count: number }>();

      if (!results || results.length === 0) return null;

      return {
        indexName,
        documentCount: results[0].document_count,
        lastIndexedAt: new Date().toISOString(),
      };
    } catch {
      return null;
    }
  }
}
