import { Hono } from 'hono';
import { authGuard } from '../../../auth/middleware/auth.middleware';
import { validate } from '../../../middleware/validation.middleware';
import type { CustomVariables, Env } from '../../../types/env.types';
import { SearchController } from '../controllers/SearchController';
import { SearchProviderFactory } from '../factories/SearchProviderFactory';
import type { ISearchProvider } from '../interfaces/ISearchProvider';
import { searchRequestSchema } from '../validators/SearchValidator';

/**
 * Exposes Search HTTP routes secured by auth guards.
 * Uses SearchProviderFactory to resolve the configured search provider dynamically.
 */
export function createSearchRoutes(
  providerOrName?: ISearchProvider | string,
): Hono<{ Bindings: Env; Variables: CustomVariables }> {
  const router = new Hono<{ Bindings: Env; Variables: CustomVariables }>();
  
  const provider = typeof providerOrName === 'string'
    ? SearchProviderFactory.getProvider(providerOrName)
    : (providerOrName || SearchProviderFactory.getProvider());

  const ctrl = new SearchController(provider);

  // Authenticate search routes
  router.use('*', authGuard);

  router.post('/', validate({ body: searchRequestSchema }), ctrl.search);
  router.get('/suggest', ctrl.suggestions);

  return router;
}
