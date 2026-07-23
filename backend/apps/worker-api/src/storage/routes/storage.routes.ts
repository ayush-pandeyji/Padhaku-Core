import { Hono } from 'hono';
import { authGuard } from '../../auth/middleware/auth.middleware';
import { idParamSchema } from '../../auth/validators/auth.validators';
import { validate } from '../../middleware/validation.middleware';
import type { CustomVariables, Env } from '../../types/env.types';
import { StorageController } from '../controllers/storage.controller';
import { copyAssetSchema, moveAssetSchema } from '../validators/storage.validators';

const storage = new Hono<{ Bindings: Env; Variables: CustomVariables }>();
const controller = new StorageController();

// 1. Public Streaming & Presigned Asset Endpoints
storage.get('/public/:id', validate({ param: idParamSchema }), controller.getPublicFile);

// 2. Authenticated Upload & Storage Management Endpoints
storage.post('/upload', authGuard, controller.upload);
storage.post('/upload-multiple', authGuard, controller.uploadMultiple);
storage.get('/:id', authGuard, validate({ param: idParamSchema }), controller.getMetadata);
storage.delete('/:id', authGuard, validate({ param: idParamSchema }), controller.deleteAsset);
storage.get(
  '/signed-url/:id',
  authGuard,
  validate({ param: idParamSchema }),
  controller.getSignedUrl,
);
storage.post('/move', authGuard, validate({ body: moveAssetSchema }), controller.moveAsset);
storage.post('/copy', authGuard, validate({ body: copyAssetSchema }), controller.copyAsset);

export { storage };
