import type { AuthPrincipal } from '../auth/types/auth.types';
import type { LoggerService } from '../lib/logger/logger.service';

export interface Env {
  // Cloudflare Bindings
  DB: D1Database;
  BUCKET: R2Bucket;
  KV: KVNamespace;

  // Public Configuration Variables
  API_VERSION: string;
  ENVIRONMENT: 'development' | 'staging' | 'production' | 'test';
  HERMES_API_URL: string;

  // Secret Variables (defined in wrangler secrets or .dev.vars)
  JWT_SECRET: string;
  GEMINI_API_KEY: string;
}

// Extend Hono's Context Variables structure to handle requestId, user, and other custom elements.
export interface CustomVariables {
  requestId: string;
  logger: LoggerService;
  responseTimeMs?: number;
  principal?: AuthPrincipal;
  body?: unknown;
  query?: unknown;
  param?: unknown;
}
