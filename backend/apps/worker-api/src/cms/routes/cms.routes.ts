import { Hono } from 'hono';
import { authGuard } from '../../auth/middleware/auth.middleware';
import { idParamSchema } from '../../auth/validators/auth.validators';
import { validate } from '../../middleware/validation.middleware';
import type { CustomVariables, Env } from '../../types/env.types';
import { CmsController } from '../controllers/cms.controller';
import {
  createContentSchema,
  searchQuerySchema,
  updateContentSchema,
} from '../validators/cms.validators';

const cms = new Hono<{ Bindings: Env; Variables: CustomVariables }>();
const controller = new CmsController();

// 1. Content Read & Search Endpoints (Public)
cms.get('/search', validate({ query: searchQuerySchema }), controller.searchContent);
cms.get('/', controller.getContentList);
cms.get('/:id', validate({ param: idParamSchema }), controller.getContentById);

// 2. Protected Content Mutation Endpoints (Authentication Required)
cms.post('/', authGuard, validate({ body: createContentSchema }), controller.createContent);
cms.put(
  '/:id',
  authGuard,
  validate({ param: idParamSchema, body: updateContentSchema }),
  controller.updateContent,
);
cms.delete('/:id', authGuard, validate({ param: idParamSchema }), controller.deleteContent);

// 3. Workflow State Transition Endpoints
cms.post('/:id/publish', authGuard, validate({ param: idParamSchema }), controller.publishContent);
cms.post('/:id/review', authGuard, validate({ param: idParamSchema }), controller.reviewContent);
cms.post('/:id/archive', authGuard, validate({ param: idParamSchema }), controller.archiveContent);

export { cms };
