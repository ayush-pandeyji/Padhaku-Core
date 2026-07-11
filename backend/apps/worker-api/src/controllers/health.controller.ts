import type { Context } from 'hono';
import type { HealthService } from '../services/health.service';

export class HealthController {
  constructor(private healthService: HealthService) {}

  /**
   * GET /
   * Root index handler. Returns a basic service identification payload.
   */
  public getIndex = (c: Context) => {
    return c.json({
      name: 'Padhaku-Core API Gateway',
      status: 'active',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    });
  };

  /**
   * GET /health (Liveness)
   * Answers: Is the Worker running? No heavy dependency checks.
   */
  public getLiveness = (c: Context) => {
    const result = this.healthService.getLiveness();
    return c.json(result, 200);
  };

  /**
   * GET /ready (Readiness)
   * Answers: Are all critical downstream bindings available and responding?
   */
  public getReadiness = async (c: Context) => {
    const result = await this.healthService.getReadiness(c.env);
    const status = result.status === 'ready' ? 200 : 503;
    return c.json(result, status);
  };

  /**
   * GET /version (Version diagnostics)
   * Returns current environment and version details.
   */
  public getVersion = (c: Context) => {
    const result = this.healthService.getVersion(c.env);
    return c.json(result, 200);
  };
}
