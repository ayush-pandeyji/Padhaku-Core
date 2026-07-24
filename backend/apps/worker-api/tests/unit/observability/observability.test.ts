// tests/unit/observability/observability.test.ts
import { describe, it, expect, beforeEach } from 'vitest';
import { Hono } from 'hono';
import { MetricsCollector } from '../../../src/modules/observability/MetricsCollector';
import { observabilityRoutes } from '../../../src/modules/observability/routes/observability.routes';

describe('Observability & Diagnostics Unit Tests', () => {

  beforeEach(() => {
    MetricsCollector.reset();
  });

  it('should return 200 at the liveness health route', async () => {
    const app = new Hono();
    app.route('/obs', observabilityRoutes);

    const res = await app.request('/obs/health/liveness');
    expect(res.status).toBe(200);

    const data = (await res.json()) as any;
    expect(data.success).toBe(true);
    expect(data.data.status).toBe('ok');
  });

  it('should record API request counts and latency correctly', async () => {
    MetricsCollector.logRequest(15, false);
    MetricsCollector.logRequest(25, true);

    const metrics = MetricsCollector.getMetrics();
    expect(metrics.requestCount).toBe(2);
    expect(metrics.errorsCount).toBe(1);
    expect(metrics.avgLatencyMs).toBe(20);
  });

  it('should return metrics JSON on routes query', async () => {
    const app = new Hono();
    app.route('/obs', observabilityRoutes);

    MetricsCollector.logRequest(10, false);
    MetricsCollector.logKVAccess(true);

    const res = await app.request('/obs/metrics');
    expect(res.status).toBe(200);

    const data = (await res.json()) as any;
    expect(data.success).toBe(true);
    expect(data.data.requestCount).toBe(1);
    expect(data.data.cacheHitRate).toBe(1);
  });
});
