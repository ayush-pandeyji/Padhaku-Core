import { Hono } from 'hono';
import { authGuard } from '../../../auth/middleware/auth.middleware';
import { validate } from '../../../middleware/validation.middleware';
import type { CustomVariables, Env } from '../../../types/env.types';
import { SearchController } from '../controllers/SearchController';
import type { ISearchProvider } from '../interfaces/ISearchProvider';
import { searchRequestSchema } from '../validators/SearchValidator';

/**
 * Exposes Search HTTP routes secured by auth guards.
 * 
 * TODO: Add RBAC role checks for admin specific indexes in Sprint 2.
 */
export function createSearchRoutes(
  provider: ISearchProvider,
): Hono<{ Bindings: Env; Variables: CustomVariables }> {
  const router = new Hono<{ Bindings: Env; Variables: CustomVariables }>();
  const ctrl = new SearchController(provider);

  // Authenticate search routes
  router.use('*', authGuard);

  router.post('/', validate({ body: searchRequestSchema }), ctrl.search);
  router.get('/suggest', ctrl.suggestions);

  return router;
}
