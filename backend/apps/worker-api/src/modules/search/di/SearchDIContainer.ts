import { SearchRepository } from '../repositories/SearchRepository';
import { RankingEngine } from '../ranking/RankingEngine';
import { FilterEngine } from '../filters/FilterEngine';
import { PermissionEngine } from '../permissions/PermissionEngine';
import { CacheManager } from '../cache/CacheManager';
import { SearchCacheManager } from '../cache/SearchCacheManager';
import { ConfigurationService } from '../config/ConfigurationService';
import { AnalyticsRepository } from '../analytics/AnalyticsRepository';
import { AnalyticsService } from '../analytics/AnalyticsService';
import { AnalyticsQueue } from '../analytics/AnalyticsQueue';
import { SearchEventDispatcher } from '../events/SearchEventDispatcher';
import { Logger, LoggerService } from '../../../lib/logger/logger.service';
import type { Env } from '../../../types/env.types';

/**
 * Enterprise Search Dependency Injection Container.
 * Resolves and wires up all search-related services, engines, cache managers, and repositories
 * dynamically based on environment configuration.
 */
export class SearchDIContainer {
  public static getDependencies(env?: Partial<Env>) {
    const db = env?.DB;
    const kv = env?.KV;
    
    const configService = new ConfigurationService(env);
    
    // Resolve provider name from config
    const providerName = configService.get('SEARCH_PROVIDER');
    const searchRepository = new SearchRepository(db, providerName);
    
    const rankingEngine = new RankingEngine();
    const filterEngine = new FilterEngine();
    const permissionEngine = new PermissionEngine();
    
    // Resolve cache provider name and KV namespace binding
    const cacheProviderName = configService.get('SEARCH_CACHE_PROVIDER');
    const cacheManager = new CacheManager(cacheProviderName, kv);
    const searchCacheManager = new SearchCacheManager(cacheManager);
    
    const analyticsRepository = new AnalyticsRepository(db);
    const analyticsQueue = new AnalyticsQueue(env?.SEARCH_ANALYTICS_QUEUE as Queue<string>);
    const asyncEnabled = configService.get('SEARCH_ANALYTICS_ASYNC') === 'true';
    const analyticsService = new AnalyticsService(analyticsRepository, analyticsQueue, asyncEnabled);
    const searchEventDispatcher = new SearchEventDispatcher();
    const logger = Logger;

    return {
      searchRepository,
      rankingEngine,
      filterEngine,
      permissionEngine,
      cacheManager: searchCacheManager,
      analyticsService,
      eventDispatcher: searchEventDispatcher,
      configService,
      logger,
    };
  }
}
