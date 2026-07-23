export interface CorsConfig {
  allowedOrigins: string[] | string;
  allowHeaders?: string[];
  allowMethods?: string[];
  exposeHeaders?: string[];
  maxAge?: number;
  credentials?: boolean;
}

export interface SecurityHeadersConfig {
  contentSecurityPolicy?: string;
  strictTransportSecurity?: string;
  xContentTypeOptions?: string;
  xFrameOptions?: string;
  xXssProtection?: string;
  referrerPolicy?: string;
}

export interface RateLimitConfig {
  windowSeconds: number;
  maxRequests: number;
}

export interface AppConfig {
  cors: CorsConfig;
  securityHeaders: SecurityHeadersConfig;
  rateLimit: RateLimitConfig;
}
