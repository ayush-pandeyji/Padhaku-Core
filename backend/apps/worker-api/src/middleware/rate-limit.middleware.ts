import { createMiddleware } from 'hono/factory';
import type { CustomVariables, Env } from '../types/env.types';
import { RateLimitError } from '../types/errors.types';

/**
 * Sliding window rate limiting middleware backed by Cloudflare KV.
 * Fails open if KV is unavailable, ensuring maximum service uptime.
 * Sets standard headers (X-RateLimit-Limit, X-RateLimit-Remaining, X-RateLimit-Reset).
 */
export const rateLimitMiddleware = createMiddleware<{ Bindings: Env; Variables: CustomVariables }>(
  async (c, next) => {
    const path = c.req.path;

    // 1. Skip rate limiting for public health endpoints
    const isExcluded =
      path === '/' ||
      path === '/health' ||
      path === '/ready' ||
      path === '/version' ||
      path.startsWith('/health/') ||
      path.startsWith('/ready/');

    if (isExcluded) {
      return await next();
    }

    // 2. Resolve target identity (authenticated User ID or Client IP address)
    const principal = c.get('principal');
    const ip = c.req.header('CF-Connecting-IP') || 'unknown';
    const rateLimitKey = principal ? `rl:user:${principal.userId}` : `rl:ip:${ip}`;

    const limit = 60; // Max 60 requests
    const windowSizeMs = 60 * 1000; // 1 minute window

    try {
      // Fail-open: If KV binding is missing, log warning and let request pass
      if (!c.env.KV) {
        console.warn('[Rate Limit] KV Namespace not bound. Failing open.');
        return await next();
      }

      const now = Date.now();
      const cached = await c.env.KV.get(rateLimitKey);
      let timestamps: number[] = cached ? JSON.parse(cached) : [];

      // Filter timestamps falling outside the sliding window
      timestamps = timestamps.filter((ts) => now - ts < windowSizeMs);

      // Check if threshold exceeded
      if (timestamps.length >= limit) {
        const oldestTimestamp = timestamps[0];
        const resetSeconds = Math.max(
          1,
          Math.round((windowSizeMs - (now - oldestTimestamp)) / 1000),
        );

        c.header('X-RateLimit-Limit', String(limit));
        c.header('X-RateLimit-Remaining', '0');
        c.header('X-RateLimit-Reset', String(resetSeconds));

        throw new RateLimitError(
          `Rate limit exceeded. Try again in ${resetSeconds} seconds.`,
          resetSeconds,
        );
      }

      // Record current request and write back to KV
      timestamps.push(now);

      // Store in KV with a 60-second expiration TTL
      await c.env.KV.put(rateLimitKey, JSON.stringify(timestamps), { expirationTtl: 60 });

      // Set telemetry headers on successful validation
      c.header('X-RateLimit-Limit', String(limit));
      c.header('X-RateLimit-Remaining', String(limit - timestamps.length));
      c.header('X-RateLimit-Reset', '60');
    } catch (err) {
      // Re-throw rate-limiting violations
      if (err instanceof RateLimitError) {
        throw err;
      }
      // Fail-open for KV errors
      console.error('[Rate Limit Error] Failed checking rate limits. Failing open.', err);
    }

    await next();
  },
);
