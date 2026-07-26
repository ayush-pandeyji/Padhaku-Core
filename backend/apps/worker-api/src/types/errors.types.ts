/**
 * Base class for all exceptions in the application.
 */
export class BaseError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(message: string, code = 'INTERNAL_ERROR', statusCode = 500) {
    super(message);
    this.name = this.constructor.name;
    this.code = code;
    this.statusCode = statusCode;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

/**
 * DomainError keeps compatibility with domain-specific exceptions.
 */
export class DomainError extends BaseError {
  constructor(message: string, code = 'DOMAIN_ERROR', statusCode = 500) {
    super(message, code, statusCode);
  }
}

/**
 * Thrown when a requested resource is not found.
 */
export class NotFoundError extends DomainError {
  constructor(message = 'Resource not found', code = 'NOT_FOUND') {
    super(message, code, 404);
  }
}

/**
 * Field-level validation failure payload structure.
 */
export interface ValidationErrorField {
  field: string;
  message: string;
}

/**
 * Thrown when client input fails syntactic or semantic validation.
 */
export class ValidationError extends BaseError {
  public readonly errors?: ValidationErrorField[];

  constructor(
    message = 'Validation failed',
    errors?: ValidationErrorField[],
    code = 'VALIDATION_ERROR',
  ) {
    super(message, code, 422);
    this.errors = errors;
  }
}

/**
 * Thrown when authentication is missing or invalid.
 */
export class AuthenticationError extends BaseError {
  constructor(message = 'Authentication required', code = 'UNAUTHENTICATED', statusCode = 401) {
    super(message, code, statusCode);
  }
}

/**
 * Kept for backward compatibility with auth middleware.
 */
export class UnauthorizedError extends AuthenticationError {
  constructor(message = 'Authentication required', code = 'UNAUTHORIZED') {
    super(message, code, 401);
  }
}

/**
 * Thrown when the authenticated principal does not have permission for the action.
 */
export class AuthorizationError extends BaseError {
  constructor(message = 'Access forbidden', code = 'UNAUTHORIZED_ACCESS', statusCode = 403) {
    super(message, code, statusCode);
  }
}

/**
 * Kept for backward compatibility.
 */
export class ForbiddenError extends AuthorizationError {
  constructor(message = 'Access forbidden', code = 'FORBIDDEN') {
    super(message, code, 403);
  }
}

/**
 * Thrown when a query or D1 database integrity constraint fails.
 */
export class DatabaseError extends BaseError {
  constructor(message = 'Database operation failed', code = 'DATABASE_ERROR') {
    super(message, code, 500);
  }
}

/**
 * Fallback for unhandled/unclassified runtime exceptions.
 */
export class InternalServerError extends BaseError {
  constructor(message = 'An unexpected internal error occurred', code = 'INTERNAL_SERVER_ERROR') {
    super(message, code, 500);
  }
}

/**
 * Thrown when a request conflicts with current server state (e.g. unique constraint).
 */
export class ConflictError extends DomainError {
  constructor(message = 'Resource state conflict', code = 'CONFLICT') {
    super(message, code, 409);
  }
}

/**
 * Thrown when the rate limits are exceeded.
 */
export class RateLimitError extends DomainError {
  public readonly retryAfterSeconds: number;

  constructor(message = 'Too many requests', retryAfterSeconds = 60, code = 'RATE_LIMIT_EXCEEDED') {
    super(message, code, 429);
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/**
 * Thrown when an external integration service (Gemini, Hermes, etc.) fails.
 */
export class ExternalServiceError extends DomainError {
  constructor(message = 'External service failure', code = 'EXTERNAL_SERVICE_FAILURE') {
    super(message, code, 502);
  }
}

/**
 * Thrown when the Cloudflare Worker runtime environment bindings fail validation.
 * Distinct from ValidationError (which covers client input) — this represents a
 * server-side configuration failure that requires operator intervention.
 */
export class ConfigurationError extends BaseError {
  constructor(message: string, code = 'CONFIGURATION_ERROR') {
    super(message, code, 500);
  }
}
