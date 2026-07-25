import { z } from 'zod';
import type { Env } from '../types/env.types';

export const envSchema = z.object({
  // Core Bindings (always required - application cannot function without these)
  DB: z.any().refine((val) => val !== undefined, {
    message: 'D1 database binding (DB) is missing or misconfigured.',
  }),
  BUCKET: z.any().refine((val) => val !== undefined, {
    message: 'R2 bucket binding (BUCKET) is missing or misconfigured.',
  }),
  KV: z.any().refine((val) => val !== undefined, {
    message: 'KV namespace binding (KV) is missing or misconfigured.',
  }),

  // Variables
  API_VERSION: z.string().default('v1'),
  ENVIRONMENT: z.enum(['development', 'staging', 'production', 'test']),
  HERMES_API_URL: z.string().url('HERMES_API_URL must be a valid URL.'),

  // Secrets (required for production features, optional in standalone mode)
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters long.'),
  // GEMINI_API_KEY is optional in standalone mode.
  // When missing, AI routes return 503 via LocalHermesAdapter.
  // Set this when HERMES_SERVICE binding is absent but direct Gemini access is desired.
  GEMINI_API_KEY: z.string().min(1).optional(),
  JWT_REFRESH_SECRET: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_APPLICATION_CREDENTIALS: z.string().optional(),
  SEARCH_API_KEY: z.string().optional(),
  ADMIN_API_KEY: z.string().optional(),
  WEBHOOK_SECRET: z.string().optional(),
  ENCRYPTION_KEY: z.string().optional(),
  SESSION_SECRET: z.string().optional(),
});


/**
 * Validates the raw environment bindings object passed from Cloudflare.
 * Throws a comprehensive configuration error if validation fails.
 */
export function validateEnv(env: unknown): Env {
  const parsed = envSchema.safeParse(env);
  if (!parsed.success) {
    const errors = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join(' | ');
    throw new Error(`[Configuration Error] ${errors}`);
  }
  return parsed.data as unknown as Env;
}
