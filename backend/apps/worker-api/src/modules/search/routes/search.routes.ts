import { Hono } from 'hono';
import { authGuard } from '../../../auth/middleware/auth.middleware';
import { requireRole } from '../../../auth/middleware/role.middleware';
import { validate } from '../../../middleware/validation.middleware';
import type { CustomVariables, Env } from '../../../types/env.types';
import { SearchController } from '../controllers/SearchController';
import { searchRequestSchema } from '../validators/SearchRequestValidator';
import { searchSanitizationMiddleware } from '../middlewares/SearchMiddleware';

const searchRouter = new Hono<{ Bindings: Env; Variables: CustomVariables }>();
const ctrl = new SearchController();

// Secure all search endpoints by default
searchRouter.use('*', authGuard);

// 1. Querying
searchRouter.get('/', searchSanitizationMiddleware, ctrl.search);
searchRouter.post(
  '/',
  validate({ body: searchRequestSchema }),
  searchSanitizationMiddleware,
  ctrl.search,
);
searchRouter.get('/entity/:entity', ctrl.searchEntity);

// 2. Suggestions & History
searchRouter.get('/suggestions', ctrl.suggestions);
searchRouter.get('/trending', ctrl.trending);
searchRouter.get('/recent', ctrl.recent);
searchRouter.get('/analytics', ctrl.analytics);

// 3. Health & Management
searchRouter.get('/health', ctrl.health);

// 4. Administrative Index Operations
searchRouter.post('/reindex', requireRole('admin'), ctrl.reindex);
searchRouter.post('/rebuild', requireRole('admin'), ctrl.rebuildIndex);
searchRouter.post('/index', requireRole('admin'), ctrl.index);
searchRouter.delete('/index/:id', requireRole('admin'), ctrl.deleteIndexEntry);

export { searchRouter };
