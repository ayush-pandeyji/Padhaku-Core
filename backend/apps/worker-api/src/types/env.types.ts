import type { AuthPrincipal } from '../auth/types/auth.types';
import type { LoggerService } from '../lib/logger/logger.service';

export interface Env {
  // Cloudflare Bindings
  DB: D1Database;
  BUCKET: R2Bucket;
  KV: KVNamespace;
  SEARCH_CACHE?: KVNamespace;

  // Caching Layer namespaces
  AI_CACHE?: KVNamespace;
  SESSION_CACHE?: KVNamespace;
  CONTENT_CACHE?: KVNamespace;
  PROMPT_CACHE?: KVNamespace;
  WORKFLOW_CACHE?: KVNamespace;
  NOTIFICATION_CACHE?: KVNamespace;
  SETTINGS_CACHE?: KVNamespace;

  // Cloudflare Queue bindings
  AI_GENERATION_QUEUE?: Queue<unknown>;
  CMS_PUBLISHING_QUEUE?: Queue<unknown>;
  PDF_PROCESSING_QUEUE?: Queue<unknown>;
  SEARCH_INDEXING_QUEUE?: Queue<unknown>;
  NOTIFICATIONS_QUEUE?: Queue<unknown>;

  // Analytics Engine Binding
  ANALYTICS_SYSTEM?: AnalyticsEngineDataset;

  // Service Bindings
  HERMES_SERVICE?: Fetcher;
  SEARCH_SERVICE?: Fetcher;
  NOTIFICATION_SERVICE?: Fetcher;
  CMS_SERVICE?: Fetcher;
  RECOMMENDATION_SERVICE?: Fetcher;

  // Public Configuration Variables
  API_VERSION: string;
  ENVIRONMENT: 'development' | 'staging' | 'production' | 'test';
  HERMES_API_URL: string;

  // Search Engine Configuration
  SEARCH_PROVIDER?: string;
  SEARCH_CACHE_PROVIDER?: string;
  SEARCH_ANALYTICS?: string;
  SEARCH_EVENTS?: string;
  SEARCH_SUGGESTIONS?: string;
  SEARCH_TRENDING?: string;
  SEARCH_ANALYTICS_QUEUE?: Queue<string>;
  SEARCH_INDEXING?: string;

  // Secret Variables (defined in wrangler secrets or .dev.vars)
  JWT_SECRET: string;
  // Optional in standalone mode: AI routes return 503 via LocalHermesAdapter when absent.
  // Provide this key when HERMES_SERVICE binding is absent but direct Gemini API access is desired.
  GEMINI_API_KEY?: string;
  JWT_REFRESH_SECRET?: string;
  RESEND_API_KEY?: string;
  OPENAI_API_KEY?: string;
  GOOGLE_CLIENT_SECRET?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_APPLICATION_CREDENTIALS?: string;
  SEARCH_API_KEY?: string;
  ADMIN_API_KEY?: string;
  WEBHOOK_SECRET?: string;
  ENCRYPTION_KEY?: string;
  SESSION_SECRET?: string;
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
