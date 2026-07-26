import type { SuggestionRepository } from './SuggestionRepository';
import { SearchCacheManager } from '../cache/SearchCacheManager';
import { SuggestionConfiguration } from './SuggestionConfiguration';
import { SuggestionEngine } from './SuggestionEngine';
import type { SuggestionContext } from './SuggestionContext';
import type { SuggestionResult } from './SuggestionResult';
import { Logger, type LoggerService } from '../../../lib/logger/logger.service';

/**
 * Service orchestrator for the Suggestion and Autocomplete pipelines.
 */
export class SuggestionService {
  private readonly engine: SuggestionEngine;

  constructor(
    private readonly repo: SuggestionRepository,
    private readonly cacheManager: SearchCacheManager = new SearchCacheManager(),
    private readonly config: SuggestionConfiguration = new SuggestionConfiguration(),
    private readonly logger: LoggerService = Logger,
  ) {
    this.engine = new SuggestionEngine(repo);
  }

  /**
   * Evaluates auto-complete and recommendations from active engines with caching integrations.
   */
  public async getSuggestions(
    term: string,
    contextParams: Partial<SuggestionContext>,
    limit = 5,
  ): Promise<SuggestionResult> {
    const startTime = Date.now();

    // 1. Validation (Task 10)
    if (term.length > 100) {
      throw new Error('Suggestion query term exceeds maximum length of 100');
    }

    const context: SuggestionContext = {
      userId: contextParams.userId,
      role: contextParams.role,
      platform: contextParams.platform || 'padhaku_default',
      language: contextParams.language || 'en',
      branch: contextParams.branch,
      semester: contextParams.semester,
      subject: contextParams.subject,
      previousSearches: contextParams.previousSearches || [],
      configuration: this.config,
    };

    // 2. Cache Lookup
    const cacheKey = `suggest:${term}:${context.userId}:${context.platform}:${limit}`;
    try {
      const cached = (await this.cacheManager.get(cacheKey)) as any;
      if (cached) {
        this.logger.info('Suggestion cache hit', { term });
        return {
          term,
          suggestions: cached.suggestions || cached,
          latencyMs: Date.now() - startTime,
        };
      }
    } catch (err) {
      this.logger.warn('Suggestion cache lookup failed', { error: (err as Error).message });
    }

    // 3. Execute Engine Runs
    const suggestions = await this.engine.getSuggestions(term, context, limit);

    const result: SuggestionResult = {
      term,
      suggestions,
      latencyMs: Date.now() - startTime,
    };

    // 4. Save to Cache
    try {
      await this.cacheManager.set(cacheKey, result as any);
    } catch (err) {
      this.logger.warn('Suggestion cache write failed', { error: (err as Error).message });
    }

    return result;
  }

  /**
   * Clears search history for a user.
   */
  public async clearHistory(userId: string): Promise<void> {
    await this.repo.clearRecentQueries(userId);
  }
}
