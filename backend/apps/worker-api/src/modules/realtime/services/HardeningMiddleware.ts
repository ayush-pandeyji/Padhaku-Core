// src/modules/realtime/services/HardeningMiddleware.ts

import type { Context, Next } from 'hono';
import { Logger } from '../../../lib/logger/logger.service';

/**
 * Custom retry wrapper with exponential backoff.
 */
export async function retryWithBackoff<T>(
  operation: () => Promise<T>,
  retries = 3,
  delayMs = 100,
): Promise<T> {
  let attempt = 0;
  while (attempt < retries) {
    try {
      return await operation();
    } catch (err) {
      attempt++;
      if (attempt >= retries) {
        throw err;
      }
      const backoffDelay = delayMs * Math.pow(2, attempt);
      Logger.warn(`HardeningMiddleware: Operation failed. Retrying...`, { attempt, backoffDelay, error: (err as Error).message });
      await new Promise(resolve => setTimeout(resolve, backoffDelay));
    }
  }
  throw new Error('Operation retries exhausted');
}

/**
 * Basic circuit breaker state tracker.
 */
export class CircuitBreaker {
  private state: 'closed' | 'open' | 'half-open' = 'closed';
  private failureCount = 0;
  private lastFailureTime = 0;

  constructor(
    private readonly threshold = 5,
    private readonly cooldownMs = 10000,
  ) {}

  async execute<T>(operation: () => Promise<T>): Promise<T> {
    const now = Date.now();

    // 1. Check if circuit is open
    if (this.state === 'open') {
      if (now - this.lastFailureTime > this.cooldownMs) {
        this.state = 'half-open';
        Logger.info('CircuitBreaker: Circuit entering Half-Open state');
      } else {
        throw new Error('Circuit Breaker is open. Requests blocked.');
      }
    }

    try {
      const result = await operation();
      if (this.state === 'half-open') {
        this.state = 'closed';
        this.failureCount = 0;
        Logger.info('CircuitBreaker: Circuit successfully restored to Closed state');
      }
      return result;
    } catch (err) {
      this.failureCount++;
      this.lastFailureTime = now;
      if (this.failureCount >= this.threshold) {
        this.state = 'open';
        Logger.error('CircuitBreaker: Circuit tripped to Open state due to consecutive failures');
      }
      throw err;
    }
  }
}

/**
 * Security headers middleware.
 */
export async function securityHeadersMiddleware(c: Context, next: Next) {
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');
  c.header('X-XSS-Protection', '1; mode=block');
  c.header('Referrer-Policy', 'strict-origin-when-cross-origin');
  c.header('Content-Security-Policy', "default-src 'self'");
  await next();
}
