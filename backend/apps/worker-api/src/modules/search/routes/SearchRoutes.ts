import { Hono } from 'hono';
import { authGuard } from '../../../auth/middleware/auth.middleware';
import { requireRole } from '../../../auth/middleware/role.middleware';
import { validate } from '../../../middleware/validation.middleware';
import type { CustomVariables, Env } from '../../../types/env.types';
import { SearchController } from '../controllers/SearchController';
import { SearchProviderFactory } from '../factories/SearchProviderFactory';
import { SearchDIContainer } from '../di/SearchDIContainer';
import { searchRequestSchema } from '../validators/SearchRequestValidator';
import { searchRouter } from './search.routes';
import { SearchService } from '../services/SearchService';
import { ServiceFactory } from '../../../lib/service-factory';
import { searchSanitizationMiddleware } from '../middlewares/SearchMiddleware';

/**
 * Exposes Search HTTP routes secured by auth guards.
 * Supports legacy mock provider injection for test harness compatibility.
 */
export function createSearchRoutes(
  providerOrName?: any,
): Hono<{ Bindings: Env; Variables: CustomVariables }> {
  if (providerOrName) {
    const provider =
      typeof providerOrName === 'string'
        ? SearchProviderFactory.getProvider(providerOrName)
        : providerOrName;

    const getSearchService = (c: any): any => {
      if (c.env?.SEARCH_SERVICE) {
        return ServiceFactory.getSearchService(c.env);
      }
      const deps = SearchDIContainer.getDependencies(c.env);
      const service = new SearchService(
        deps.searchRepository,
        deps.rankingEngine,
        deps.filterEngine,
        deps.permissionEngine,
        deps.cacheManager,
        deps.analyticsService,
        deps.eventDispatcher,
        deps.configService,
        deps.logger,
      );
      if (provider) {
        (service as any).searchRepository.provider = provider;
      }
      return service;
    };

    const router = new Hono<{ Bindings: Env; Variables: CustomVariables }>();
    const ctrl = new SearchController(getSearchService);

    router.use('*', authGuard);
    router.get('/', searchSanitizationMiddleware, ctrl.search);
    router.post(
      '/',
      validate({ body: searchRequestSchema }),
      searchSanitizationMiddleware,
      ctrl.search,
    );
    router.get('/entity/:entity', ctrl.searchEntity);
    router.get('/suggestions', ctrl.suggestions);
    router.get('/trending', ctrl.trending);
    router.get('/recent', ctrl.recent);
    router.get('/analytics', ctrl.analytics);
    router.get('/health', ctrl.health);
    router.post('/reindex', requireRole('admin'), ctrl.reindex);
    router.post('/rebuild', requireRole('admin'), ctrl.rebuildIndex);
    router.post('/index', requireRole('admin'), ctrl.index);
    router.delete('/index/:id', requireRole('admin'), ctrl.deleteIndexEntry);

    return router;
  }

  return searchRouter;
}
