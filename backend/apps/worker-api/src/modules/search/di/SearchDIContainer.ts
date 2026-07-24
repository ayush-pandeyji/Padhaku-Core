import { SearchRepository } from '../repositories/SearchRepository';
import { RankingEngine } from '../ranking/RankingEngine';
import { FilterEngine } from '../filters/FilterEngine';
import { PermissionEngine } from '../permissions/PermissionEngine';
import { CacheManager } from '../cache/CacheManager';
import { SearchCacheManager } from '../cache/SearchCacheManager';
import { AnalyticsRepository } from '../analytics/AnalyticsRepository';
import { SearchEventDispatcher } from '../events/SearchEventDispatcher';
import { ConfigurationService } from '../config/ConfigurationService';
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
    const analyticsService = new AnalyticsService(analyticsRepository);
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
