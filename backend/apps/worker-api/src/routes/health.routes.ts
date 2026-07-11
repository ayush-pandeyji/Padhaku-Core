import { Hono } from 'hono';
import { HealthController } from '../controllers/health.controller';
import { HealthService } from '../services/health.service';
import type { CustomVariables, Env } from '../types/env.types';

const health = new Hono<{ Bindings: Env; Variables: CustomVariables }>();

// 1. Manually instantiate dependencies
const healthService = new HealthService();
const healthController = new HealthController(healthService);

// 2. Map monitoring endpoints
// Supports both direct root mapping (e.g. GET /ready) and health prefix mapping (e.g. GET /health/ready)
health.get('/', healthController.getIndex);
health.get('/health', healthController.getLiveness);
health.get('/ready', healthController.getReadiness);
health.get('/health/ready', healthController.getReadiness);
health.get('/version', healthController.getVersion);
health.get('/health/version', healthController.getVersion);

export { health };
