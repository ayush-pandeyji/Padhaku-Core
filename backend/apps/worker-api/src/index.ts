import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers';
import { validateEnv } from './config/env.config';
import { authMiddleware } from './middleware/auth.middleware';
import { globalErrorHandler, notFoundHandler } from './middleware/error.middleware';
import { loggingMiddleware } from './middleware/logging.middleware';
import { rateLimitMiddleware } from './middleware/rate-limit.middleware';
import { requestIdMiddleware } from './middleware/request-id.middleware';
import { responseTimeMiddleware } from './middleware/response-time.middleware';
import { health } from './routes/health.routes';
import type { CustomVariables, Env } from './types/env.types';

// Create Hono Application Instance
const app = new Hono<{ Bindings: Env; Variables: CustomVariables }>();

// 1. Dynamic Environment Validation Middleware (runs on request entry)
app.use('*', async (c, next) => {
  if (c.env.ENVIRONMENT !== 'test') {
    validateEnv(c.env);
  }
  await next();
});

// 2. Global Middleware Stack (in strict logical sequence)
// CORS (First in chain - handles OPTIONS preflight checks unconditionally)
app.use(
  '*',
  cors({
    origin: (origin) => origin, // Customize in staging/production environment configs
    allowMethods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
    exposeHeaders: ['X-Request-ID', 'X-RateLimit-Remaining', 'X-Response-Time'],
    maxAge: 86400,
    credentials: true,
  }),
);

// Request Trace ID Generator
app.use('*', requestIdMiddleware);

// Response Time Calculator
app.use('*', responseTimeMiddleware);

// Structured JSON Logger
app.use('*', loggingMiddleware);

// HTTP Security Headers (HSTS, CSP, Clickjacking, XSS Protection)
app.use('*', secureHeaders());

// Authentication Principal Extractor
app.use('*', authMiddleware);

// KV-Backed Sliding Window Rate Limiter
app.use('*', rateLimitMiddleware);

// 3. Register Health & Observability Routes (mounted at root level)
app.route('/', health);

// 4. API Version Prefix Routing Group
const api = new Hono<{ Bindings: Env; Variables: CustomVariables }>();

// Mount modular sub-routes
import { content } from './routes/content.routes';
api.route('/content', content);

// Mount versioned sub-routers
app.route('/v1', api);
app.route('/api/v1', api);

// 5. Global Error & 404 Route boundaries
app.onError(globalErrorHandler);
app.notFound(notFoundHandler);

export default app;
