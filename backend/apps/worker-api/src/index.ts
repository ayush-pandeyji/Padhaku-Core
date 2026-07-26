import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { secureHeaders } from 'hono/secure-headers';
import { assessment } from './assessment/routes/assessment.routes';
import { assignment } from './assignment/routes/assignment.routes';
import { auth } from './auth/routes/auth.routes';
import { appConfig } from './config/app.config';
import { validateEnv } from './config/env.config';
import { globalErrorHandler, notFoundHandler } from './middleware/error.middleware';
import { loggingMiddleware } from './middleware/logging.middleware';
import { safeJsonParser } from './middleware/parser.middleware';
import { rateLimitMiddleware } from './middleware/rate-limit.middleware';
import { requestIdMiddleware } from './middleware/request-id.middleware';
import { responseTimeMiddleware } from './middleware/response-time.middleware';
import { createSearchRoutes } from './modules/search/routes/SearchRoutes';
import { platform } from './platform/routes/platform.routes';
import { content } from './routes/content.routes';
import { health } from './routes/health.routes';
import { storage } from './storage/routes/storage.routes';
import { student } from './student/routes/student.routes';
import { teacher } from './teacher/routes/teacher.routes';
import { admin } from './admin/routes/admin.routes';
import { recommendationRoutes } from './modules/recommendation/routes/recommendation.routes';
import { notificationRoutes } from './modules/notification/routes/notification.routes';
import { observabilityRoutes } from './modules/observability/routes/observability.routes';
import { betaRoutes } from './modules/beta/routes/beta.routes';
import type { CustomVariables, Env } from './types/env.types';
import { createAiRoutes } from './modules/ai/routes/AiRoutes';
import { QueueConsumer } from './modules/queue/QueueConsumer';
import { CronScheduler } from './modules/queue/CronScheduler';
import { intelligenceRouter } from './modules/intelligence/routes/intelligence.routes';

// Create Hono Application Instance
const app = new Hono<{ Bindings: Env; Variables: CustomVariables }>();

// 1. Dynamic Environment Validation Middleware (runs on request entry)
// Validates the Cloudflare runtime `env` object (c.env) — the only correct
// source for Worker secrets and bindings. NOT process.env, NOT import.meta.env.
// Uses per-isolate caching so Zod only runs once per cold-start (not per request).
app.use('*', async (c, next) => {
  if (c.env.ENVIRONMENT !== 'test') {
    // validateEnv reads c.env (the Cloudflare runtime-injected env object)
    // and throws ConfigurationError if any required binding/secret is missing.
    // Secrets (JWT_SECRET, etc.) must be set via:
    //   wrangler secret put <KEY> --env production
    // NOT in wrangler.jsonc vars (which are plaintext and committed to source control).
    validateEnv(c.env);
  }
  await next();
});

// 2. Global Middleware Stack (in strict logical sequence)

// CORS (First in chain - handles OPTIONS preflight checks unconditionally using appConfig settings)
app.use(
  '*',
  cors({
    origin: (origin) => {
      if (!origin) return '';
      const allowed = appConfig.cors.allowedOrigins;
      if (Array.isArray(allowed)) {
        return allowed.includes(origin) ? origin : allowed[0];
      }
      return allowed === '*' ? origin : allowed;
    },
    allowMethods: appConfig.cors.allowMethods,
    allowHeaders: appConfig.cors.allowHeaders,
    exposeHeaders: ['X-Request-ID', 'X-RateLimit-Remaining', 'X-Response-Time'],
    maxAge: appConfig.cors.maxAge,
    credentials: appConfig.cors.credentials,
  }),
);

// Request Trace ID Generator
app.use('*', requestIdMiddleware);

// Safe JSON Body Parser (handles parse errors gracefully before downstream execution)
app.use('*', safeJsonParser);

// Response Time Calculator
app.use('*', responseTimeMiddleware);

// Structured JSON Logger
app.use('*', loggingMiddleware);

// HTTP Security Headers (HSTS, clickjacking, mime protection matching appConfig)
app.use(
  '*',
  secureHeaders({
    strictTransportSecurity: appConfig.securityHeaders.strictTransportSecurity,
    xContentTypeOptions: appConfig.securityHeaders.xContentTypeOptions,
    xFrameOptions: appConfig.securityHeaders.xFrameOptions,
    xXssProtection: appConfig.securityHeaders.xXssProtection,
    referrerPolicy: appConfig.securityHeaders.referrerPolicy,
  }),
);

// KV-Backed Sliding Window Rate Limiter
app.use('*', rateLimitMiddleware);

// 3. Register Health & Observability Routes (mounted at root level)
app.route('/', health);

// 4. API Version Prefix Routing Group
const api = new Hono<{ Bindings: Env; Variables: CustomVariables }>();

// Mount modular domain sub-routes
api.route('/auth', auth);
api.route('/platform', platform);
api.route('/content', content);
api.route('/storage', storage);
api.route('/assessment', assessment);
api.route('/assignments', assignment);
api.route('/student', student);
api.route('/teacher', teacher);
api.route('/admin', admin);
api.route('/recommendations', recommendationRoutes);
api.route('/notifications', notificationRoutes);
api.route('/observability', observabilityRoutes);
api.route('/beta', betaRoutes);
api.route('/search', createSearchRoutes());
api.route('/ai', createAiRoutes());
api.route('/intelligence', intelligenceRouter);

// Mount versioned sub-routers
app.route('/v1', api);
app.route('/api/v1', api);

// 5. Global Error & 404 Route boundaries
app.onError(globalErrorHandler);
app.notFound(notFoundHandler);

export default {
  fetch: app.fetch,
  // biome-ignore lint/suspicious/noExplicitAny: dynamic queue message payload
  async queue(batch: MessageBatch<any>, env: Env, ctx: ExecutionContext): Promise<void> {
    await QueueConsumer.consume(batch, env, ctx);
  },
  async scheduled(event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    await CronScheduler.handleScheduled(event, env, ctx);
  },
};
