/**
 * Base class for all domain-specific exceptions in the application.
 */
export class DomainError extends Error {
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
 * Thrown when a requested resource is not found.
 */
export class NotFoundError extends DomainError {
  constructor(message = 'Resource not found', code = 'NOT_FOUND') {
    super(message, code, 404);
  }
}

/**
 * Thrown when client input fails syntactic or semantic validation.
 */
export interface ValidationErrorField {
  field: string;
  message: string;
}

export class ValidationError extends DomainError {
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
export class UnauthorizedError extends DomainError {
  constructor(message = 'Authentication required', code = 'UNAUTHORIZED') {
    super(message, code, 401);
  }
}

/**
 * Thrown when the authenticated principal does not have permission for the action.
 */
export class ForbiddenError extends DomainError {
  constructor(message = 'Access forbidden', code = 'FORBIDDEN') {
    super(message, code, 403);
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
