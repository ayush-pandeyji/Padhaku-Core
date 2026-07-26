// src/modules/observability/routes/observability.routes.ts
import { Hono } from 'hono';
import { sendSuccess } from '../../../utils/response.utils';
import { MetricsCollector } from '../MetricsCollector';
import type { CustomVariables, Env } from '../../../types/env.types';

const observabilityRoutes = new Hono<{ Bindings: Env; Variables: CustomVariables }>();

// Liveness check (checks that Worker is running)
observabilityRoutes.get('/health/liveness', (c) => {
  return sendSuccess(c, { status: 'ok', timestamp: new Date().toISOString() }, 200);
});

// Readiness check (checks that DB, R2, and KV bindings are fully accessible)
observabilityRoutes.get('/health/readiness', async (c) => {
  const checks: Record<string, boolean> = {
    db: false,
    kv: false,
    bucket: false,
  };

  // 1. Verify D1 database binding
  if (c.env.DB) {
    try {
      // Execute a quick simple validation query
      await c.env.DB.prepare('SELECT 1').first();
      checks.db = true;
    } catch {
      checks.db = false;
    }
  }

  // 2. Verify KV namespace binding
  if (c.env.KV) {
    try {
      await c.env.KV.put('__healthcheck__', '1');
      await c.env.KV.get('__healthcheck__');
      checks.kv = true;
    } catch {
      checks.kv = false;
    }
  }

  // 3. Verify R2 Bucket binding
  if (c.env.BUCKET) {
    try {
      await c.env.BUCKET.list({ limit: 1 });
      checks.bucket = true;
    } catch {
      checks.bucket = false;
    }
  }

  const allHealthy = Object.values(checks).every(Boolean);

  if (!allHealthy) {
    return c.json(
      {
        success: false,
        status: 'unhealthy',
        timestamp: new Date().toISOString(),
        checks,
      },
      503,
    );
  }

  return sendSuccess(c, { status: 'healthy', checks, timestamp: new Date().toISOString() }, 200);
});

// Expose gathered telemetry metrics
observabilityRoutes.get('/metrics', (c) => {
  const metrics = MetricsCollector.getMetrics();
  return sendSuccess(c, metrics, 200);
});

export { observabilityRoutes };
