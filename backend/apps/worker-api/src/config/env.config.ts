import { z } from 'zod';
import { ConfigurationError } from '../types/errors.types';
import type { Env } from '../types/env.types';

// ---------------------------------------------------------------------------
// Environment Schema
// ---------------------------------------------------------------------------
// IMPORTANT — Cloudflare Workers Architecture:
//   All bindings (D1, R2, KV, Secrets, Vars) are injected by the Cloudflare
//   runtime into the `env` parameter of the `fetch(request, env, ctx)` handler.
//
//   DO NOT use process.env  — Node.js process environment; does not exist in Workers.
//   DO NOT use import.meta.env — Vite/bundler construct; not available at runtime.
//   DO NOT use globalThis    — env bindings are NOT global; they're per-request.
//
//   The ONLY correct source is `c.env` in Hono context (which is the runtime `env`).
//
// Secrets vs Vars:
//   - `vars` in wrangler.jsonc  → plaintext, committed, in c.env
//   - `wrangler secret put`     → encrypted, NOT in wrangler.jsonc, in c.env at runtime
//   - Dashboard "Variables & Secrets" → same as above; MUST be set per-environment
//
//   e.g. `wrangler secret put JWT_SECRET --env production`
//   sets the secret for the `padhaku-core-api-production` Worker.
//   Omitting `--env production` sets it on the DEFAULT worker (`padhaku-core-api`)
//   which is a DIFFERENT Worker from the production deployment.
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Per-Isolate Validation Cache
// ---------------------------------------------------------------------------
// In Cloudflare Workers, the same Worker isolate can handle multiple requests
// in sequence. The `env` object reference is IDENTICAL across all requests
// within the same isolate lifetime. By caching the validation result keyed
// on the env object reference (WeakMap — no memory leak, GC-friendly), we
// run Zod's parse exactly ONCE per cold start instead of once per request.
//
// This is safe because:
//   1. Cloudflare guarantees env is immutable during the isolate's lifetime.
//   2. Secrets cannot change between requests in the same isolate.
//   3. A new isolate (new cold start) gets a new env reference → re-validates.
// ---------------------------------------------------------------------------
const validatedEnvCache = new WeakMap<object, Env>();

/**
 * Validates the raw Cloudflare Worker runtime env bindings object.
 *
 * - Reads from the actual Worker runtime `env` (via Hono's `c.env`) — the only
 *   correct source for secrets and bindings in Cloudflare Workers.
 * - Caches the validated result per isolate lifetime (WeakMap on env reference).
 * - Throws `ConfigurationError` (a `BaseError` subclass) on failure, so the
 *   global error handler returns a properly structured 500 response with the
 *   exact missing binding/secret names visible in the response body.
 *
 * @param env - The raw env object from `c.env` (Hono) or the Worker fetch handler.
 * @returns The validated, type-safe Env object.
 * @throws {ConfigurationError} when any required binding or secret is absent.
 */
export function validateEnv(env: unknown): Env {
  // Return cached result if this env reference was already validated successfully.
  if (env !== null && typeof env === 'object') {
    const cached = validatedEnvCache.get(env as object);
    if (cached !== undefined) {
      return cached;
    }
  }

  const parsed = envSchema.safeParse(env);

  if (!parsed.success) {
    const errors = parsed.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join(' | ');

    // Log the full details to the Worker runtime console (visible in wrangler tail)
    // BEFORE throwing, so the operator sees context even if the error is swallowed.
    console.error(
      '[Worker Configuration] FATAL: Environment binding validation failed.',
      {
        missing: parsed.error.issues.map((i) => i.path.join('.')),
        details: errors,
        hint: [
          'Secrets must be set PER-ENVIRONMENT.',
          'For production: wrangler secret put <KEY> --env production',
          'Omitting --env targets the DEFAULT (dev) worker, not production.',
          'Verify: wrangler secret list --env production',
        ],
      },
    );

    throw new ConfigurationError(
      `[Configuration Error] ${errors}`,
      'CONFIGURATION_ERROR',
    );
  }

  const validatedEnv = parsed.data as unknown as Env;

  // Cache the validated result for subsequent requests in this isolate.
  if (env !== null && typeof env === 'object') {
    validatedEnvCache.set(env as object, validatedEnv);
  }

  return validatedEnv;
}
