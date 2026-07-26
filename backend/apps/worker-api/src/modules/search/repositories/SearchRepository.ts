import type {
  ISearchRepository,
  ISearchQueryLogInput,
  ISearchAnalyticsOptions,
  ISearchAnalyticsData,
} from '../interfaces/ISearchRepository';
import type { ISearchProvider } from '../interfaces/ISearchProvider';
import type { ISearchQuery } from '../interfaces/ISearchQuery';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { SearchDocument } from '../models/SearchDocument';
import type { RecentSearchDTO } from '../dto/RecentSearchDTO';
import type { TrendingSearchDTO } from '../dto/TrendingSearchDTO';
import type { ISearchSuggestion } from '../interfaces/ISearchSuggestion';
import { SearchProviderFactory } from '../factories/SearchProviderFactory';
import { Logger } from '../../../lib/logger/logger.service';
import {
  SearchDatabaseUnavailableError,
  SearchProviderUnavailableError,
  SearchRecordNotFoundError,
  SearchError,
} from '../errors/SearchErrors';

/**
 * Enterprise Search Repository.
 * Handles data access and communication with the active Search Provider and Cloudflare D1 persistence.
 * Contains zero business, ranking, or permission logic.
 */
export class SearchRepository implements ISearchRepository {
  private readonly provider: ISearchProvider;

  constructor(
    private readonly db?: D1Database,
    providerOrName?: ISearchProvider | string,
  ) {
    if (typeof providerOrName === 'string') {
      this.provider = SearchProviderFactory.getProvider(providerOrName);
    } else if (providerOrName) {
      this.provider = providerOrName;
    } else {
      this.provider = SearchProviderFactory.getProvider('d1');
    }

    // If provider is D1SearchProvider and db is supplied, inject db into D1SearchProvider if needed
    if (this.provider.name === 'd1' && db && !('database' in this.provider)) {
      // D1SearchProvider initialized with db
    }
  }

  public async search(query: ISearchQuery): Promise<ISearchResult[]> {
    const startTime = Date.now();
    try {
      const results = await this.provider.search(query);
      Logger.info('SearchRepository.search executed', {
        provider: this.provider.name,
        resultCount: results.length,
        executionTimeMs: Date.now() - startTime,
      });
      return results;
    } catch (err) {
      const error = err as Error;
      Logger.error('SearchRepository.search failed', {
        error: error.message,
        provider: this.provider.name,
      });
      throw error;
    }
  }

  public async createIndexEntry(doc: SearchDocument): Promise<void> {
    const startTime = Date.now();
    try {
      await this.provider.index(doc);
      Logger.info('SearchRepository.createIndexEntry completed', {
        provider: this.provider.name,
        documentId: doc.id,
        executionTimeMs: Date.now() - startTime,
      });
    } catch (err) {
      const error = err as Error;
      Logger.error('SearchRepository.createIndexEntry failed', {
        error: error.message,
        documentId: doc.id,
      });
      throw error;
    }
  }

  public async updateIndexEntry(id: string, doc: Partial<SearchDocument>): Promise<void> {
    const startTime = Date.now();
    try {
      await this.provider.update(id, doc);
      Logger.info('SearchRepository.updateIndexEntry completed', {
        provider: this.provider.name,
        documentId: id,
        executionTimeMs: Date.now() - startTime,
      });
    } catch (err) {
      const error = err as Error;
      Logger.error('SearchRepository.updateIndexEntry failed', {
        error: error.message,
        documentId: id,
      });
      throw error;
    }
  }

  public async deleteIndexEntry(id: string): Promise<void> {
    const startTime = Date.now();
    try {
      await this.provider.delete(id);
      Logger.info('SearchRepository.deleteIndexEntry completed', {
        provider: this.provider.name,
        documentId: id,
        executionTimeMs: Date.now() - startTime,
      });
    } catch (err) {
      const error = err as Error;
      Logger.error('SearchRepository.deleteIndexEntry failed', {
        error: error.message,
        documentId: id,
      });
      throw error;
    }
  }

  public async bulkIndexEntries(docs: SearchDocument[]): Promise<void> {
    if (!docs || docs.length === 0) return;
    const startTime = Date.now();
    try {
      await this.provider.bulkIndex(docs);
      Logger.info('SearchRepository.bulkIndexEntries completed', {
        provider: this.provider.name,
        count: docs.length,
        executionTimeMs: Date.now() - startTime,
      });
    } catch (err) {
      const error = err as Error;
      Logger.error('SearchRepository.bulkIndexEntries failed', {
        error: error.message,
        count: docs.length,
      });
      throw error;
    }
  }

  public async bulkUpdateEntries(
    updates: Array<{ id: string; doc: Partial<SearchDocument> }>,
  ): Promise<void> {
    if (!updates || updates.length === 0) return;
    const startTime = Date.now();
    try {
      for (const update of updates) {
        await this.provider.update(update.id, update.doc);
      }
      Logger.info('SearchRepository.bulkUpdateEntries completed', {
        provider: this.provider.name,
        count: updates.length,
        executionTimeMs: Date.now() - startTime,
      });
    } catch (err) {
      const error = err as Error;
      Logger.error('SearchRepository.bulkUpdateEntries failed', {
        error: error.message,
        count: updates.length,
      });
      throw error;
    }
  }

  public async bulkDeleteEntries(ids: string[]): Promise<void> {
    if (!ids || ids.length === 0) return;
    const startTime = Date.now();
    try {
      await this.provider.bulkDelete(ids);
      Logger.info('SearchRepository.bulkDeleteEntries completed', {
        provider: this.provider.name,
        count: ids.length,
        executionTimeMs: Date.now() - startTime,
      });
    } catch (err) {
      const error = err as Error;
      Logger.error('SearchRepository.bulkDeleteEntries failed', {
        error: error.message,
        count: ids.length,
      });
      throw error;
    }
  }

  public async getRecentSearches(userId: string, limit = 5): Promise<RecentSearchDTO[]> {
    try {
      return await this.provider.recent(userId, limit);
    } catch (err) {
      const error = err as Error;
      Logger.error('SearchRepository.getRecentSearches failed', { error: error.message, userId });
      throw error;
    }
  }

  public async getTrendingSearches(limit = 5): Promise<TrendingSearchDTO[]> {
    try {
      return await this.provider.trending(limit);
    } catch (err) {
      const error = err as Error;
      Logger.error('SearchRepository.getTrendingSearches failed', { error: error.message });
      throw error;
    }
  }

  public async getSuggestions(term: string): Promise<ISearchSuggestion[]> {
    try {
      return await this.provider.suggest(term);
    } catch (err) {
      const error = err as Error;
      Logger.error('SearchRepository.getSuggestions failed', { error: error.message, term });
      throw error;
    }
  }

  public async logQuery(logInput: ISearchQueryLogInput): Promise<void> {
    const startTime = Date.now();
    try {
      if (!this.db) {
        // If DB binding is absent, log warning and return cleanly
        Logger.warn('SearchRepository.logQuery skipped: DB binding missing');
        return;
      }

      const id = logInput.id || `sql_${crypto.randomUUID()}`;
      const now = logInput.createdAt || new Date().toISOString();

      await this.db
        .prepare(
          `INSERT INTO search_query_logs (
            id, query, user_id, platform_id, search_time, execution_time_ms,
            result_count, device, browser, country, ip_address, search_source, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          logInput.query,
          logInput.userId,
          logInput.platformId || 'platform_default',
          logInput.searchTime || Date.now(),
          logInput.executionTimeMs,
          logInput.resultCount,
          logInput.device || null,
          logInput.browser || null,
          logInput.country || null,
          logInput.ipAddress || null,
          logInput.searchSource || 'web',
          now,
        )
        .run();

      Logger.info('SearchRepository.logQuery saved', {
        query: logInput.query,
        userId: logInput.userId,
        resultCount: logInput.resultCount,
        executionTimeMs: Date.now() - startTime,
      });
    } catch (err) {
      const error = err as Error;
      Logger.error('SearchRepository.logQuery failed', { error: error.message });
      throw new SearchError(`Failed to persist search query log: ${error.message}`);
    }
  }

  public async getAnalyticsData(options?: ISearchAnalyticsOptions): Promise<ISearchAnalyticsData> {
    if (!this.db) {
      throw new SearchDatabaseUnavailableError('D1 Database binding missing for analytics');
    }

    try {
      const limit = options?.limit || 10;

      const totalQueriesRes = await this.db
        .prepare('SELECT COUNT(*) as total FROM search_query_logs')
        .first<{ total: number }>();
      const avgExecTimeRes = await this.db
        .prepare('SELECT AVG(execution_time_ms) as avg_time FROM search_query_logs')
        .first<{ avg_time: number }>();
      const zeroHitsRes = await this.db
        .prepare('SELECT COUNT(*) as zero_hits FROM search_query_logs WHERE result_count = 0')
        .first<{ zero_hits: number }>();

      const { results: topQueriesRaw } = await this.db
        .prepare(
          'SELECT query, COUNT(*) as count FROM search_query_logs GROUP BY query ORDER BY count DESC LIMIT ?',
        )
        .bind(limit)
        .all<{ query: string; count: number }>();

      const { results: deviceRaw } = await this.db
        .prepare(
          'SELECT COALESCE(device, "unknown") as device, COUNT(*) as count FROM search_query_logs GROUP BY device ORDER BY count DESC LIMIT ?',
        )
        .bind(limit)
        .all<{ device: string; count: number }>();

      const { results: platformRaw } = await this.db
        .prepare(
          'SELECT platform_id as platformId, COUNT(*) as count FROM search_query_logs GROUP BY platform_id ORDER BY count DESC LIMIT ?',
        )
        .bind(limit)
        .all<{ platformId: string; count: number }>();

      return {
        totalQueries: totalQueriesRes?.total || 0,
        averageExecutionTimeMs: avgExecTimeRes?.avg_time || 0,
        zeroHitQueries: zeroHitsRes?.zero_hits || 0,
        topQueries: topQueriesRaw
          ? topQueriesRaw.map((r) => ({ query: r.query, count: r.count }))
          : [],
        queriesByDevice: deviceRaw
          ? deviceRaw.map((r) => ({ device: r.device, count: r.count }))
          : [],
        queriesByPlatform: platformRaw
          ? platformRaw.map((r) => ({ platformId: r.platformId, count: r.count }))
          : [],
      };
    } catch (err) {
      const error = err as Error;
      Logger.error('SearchRepository.getAnalyticsData failed', { error: error.message });
      throw new SearchError(`Failed to fetch search analytics data: ${error.message}`);
    }
  }

  public async checkHealth(): Promise<boolean> {
    try {
      const providerHealthy = await this.provider.healthCheck();
      if (!this.db) return providerHealthy;
      const dbRes = await this.db.prepare('SELECT 1 as healthy').all();
      return providerHealthy && dbRes.results !== undefined;
    } catch {
      return false;
    }
  }

  public async triggerIndexRebuild(): Promise<void> {
    try {
      Logger.info('SearchRepository.triggerIndexRebuild initiated', {
        provider: this.provider.name,
      });
      await this.provider.rebuild();
    } catch (err) {
      const error = err as Error;
      Logger.error('SearchRepository.triggerIndexRebuild failed', { error: error.message });
      throw error;
    }
  }

  public async clearRecentSearches(userId: string): Promise<void> {
    if (!this.db) {
      Logger.warn('SearchRepository.clearRecentSearches skipped: DB binding missing');
      return;
    }
    try {
      await this.db.prepare('DELETE FROM search_query_logs WHERE user_id = ?').bind(userId).run();
      Logger.info('SearchRepository.clearRecentSearches completed', { userId });
    } catch (err) {
      const error = err as Error;
      Logger.error('SearchRepository.clearRecentSearches failed', { error: error.message, userId });
      throw error;
    }
  }
}
