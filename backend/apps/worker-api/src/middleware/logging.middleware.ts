import { createMiddleware } from 'hono/factory';
import type { CustomVariables, Env } from '../types/env.types';

/**
 * Middleware for structured, machine-readable JSON logging.
 * Logs incoming request parameters and outgoing response latency and status.
 * Fails open to ensure logging errors never disrupt user traffic.
 */
export const loggingMiddleware = createMiddleware<{ Bindings: Env; Variables: CustomVariables }>(
  async (c, next) => {
    const traceId = c.get('requestId') || 'unknown';
    const method = c.req.method;
    const path = c.req.path;
    const userAgent = c.req.header('User-Agent') || 'unknown';
    const ip = c.req.header('CF-Connecting-IP') || 'unknown';
    const startTime = performance.now();

    // 1. Log Request Start (Fail-safe)
    try {
      console.log(
        JSON.stringify({
          level: 'info',
          type: 'request',
          traceId,
          method,
          path,
          userAgent,
          ip,
          timestamp: new Date().toISOString(),
        }),
      );
    } catch (_logError) {
      // Swallowed silently so client request continues unaffected
    }

    try {
      await next();
    } finally {
      // 2. Log Response Details (Fail-safe)
      try {
        const endTime = performance.now();
        const durationMs = Math.round(endTime - startTime);
        const status = c.res.status;
        const contentLength = c.res.headers.get('Content-Length') || '0';

        console.log(
          JSON.stringify({
            level: 'info',
            type: 'response',
            traceId,
            status,
            durationMs,
            contentLength: Number.parseInt(contentLength, 10) || 0,
            timestamp: new Date().toISOString(),
          }),
        );
      } catch (_logError) {
        // Swallowed silently
      }
    }
  },
);
