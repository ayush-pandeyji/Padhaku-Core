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

import type { LoggerService } from '../lib/logger/logger.service';

// Extend Hono's Context Variables structure to handle requestId, user, and other custom elements.
export interface CustomVariables {
  requestId: string;
  logger: LoggerService;
  responseTimeMs?: number;
  principal?: {
    userId: string;
    roles: string[];
    permissions: string[];
  };
  body?: unknown;
  query?: unknown;
  param?: unknown;
}
