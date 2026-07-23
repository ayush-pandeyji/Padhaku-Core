import type { AppConfig } from '../types/config.types';

/**
 * Global static application configurations.
 * Decouples static tuning properties from Hono routing and middleware logics.
 */
export const appConfig: AppConfig = {
  cors: {
    allowedOrigins: ['https://padhaku.app', 'https://admin.padhaku.app', 'http://localhost:3000'],
    allowHeaders: ['Content-Type', 'Authorization', 'X-Request-Id'],
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    maxAge: 86400, // 24 hours
    credentials: true,
  },
  securityHeaders: {
    // Cloudflare Worker optimized headers
    strictTransportSecurity: 'max-age=63072000; includeSubDomains; preload',
    xContentTypeOptions: 'nosniff',
    xFrameOptions: 'DENY',
    xXssProtection: '1; mode=block',
    referrerPolicy: 'no-referrer-when-downgrade',
  },
  rateLimit: {
    windowSeconds: 60,
    maxRequests: 100, // Default 100 requests per IP per minute
  },
};
