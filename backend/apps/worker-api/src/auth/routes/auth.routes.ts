import { Hono } from 'hono';
import { validate } from '../../middleware/validation.middleware';
import type { CustomVariables, Env } from '../../types/env.types';
import { AuthController } from '../controllers/auth.controller';
import { authGuard } from '../middleware/auth.middleware';
import {
  createApiKeySchema,
  idParamSchema,
  loginSchema,
  refreshTokenSchema,
  registerSchema,
} from '../validators/auth.validators';

const auth = new Hono<{ Bindings: Env; Variables: CustomVariables }>();
const controller = new AuthController();

// 1. Public Authentication Endpoints
auth.post('/register', validate({ body: registerSchema }), controller.register);
auth.post('/login', validate({ body: loginSchema }), controller.login);
auth.post('/refresh', validate({ body: refreshTokenSchema }), controller.refresh);

// 2. Protected Endpoints (require authentication)
auth.use('/logout', authGuard);
auth.post('/logout', controller.logout);

auth.use('/me', authGuard);
auth.get('/me', controller.me);

auth.use('/sessions', authGuard);
auth.get('/sessions', controller.getSessions);

auth.use('/sessions/:id', authGuard);
auth.delete('/sessions/:id', validate({ param: idParamSchema }), controller.revokeSession);

auth.use('/api-key', authGuard);
auth.post('/api-key', validate({ body: createApiKeySchema }), controller.createApiKey);

auth.use('/api-key/:id', authGuard);
auth.delete('/api-key/:id', validate({ param: idParamSchema }), controller.revokeApiKey);

export { auth };
