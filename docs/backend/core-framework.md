# Core Framework Architecture & Design Blueprint

This document details the reusable **Backend Core Framework** for **Padhaku-Core**, running on Cloudflare Workers with Hono and TypeScript. This framework establishes the foundational layers that all subsequent domain modules (Academics, Content, Assessment, etc.) build upon.

---

## Architecture Overview

The core framework enforces a modular, testable, and robust Clean Architecture. Each request flows through a series of boundary guards, sanitizers, and handlers before interacting with the database.

```
Incoming Request
      │
      ▼
┌────────────────────────┐
│  Request ID Generation │   <-- Injects unique X-Request-ID trace header
└─────────┬──────────────┘
          │
          ▼
┌────────────────────────┐
│    Safe JSON Parser    │   <-- Intercepts body parsing safely (prevents crashes)
└─────────┬──────────────┘
          │
          ▼
┌────────────────────────┐
│     CORS & Headers     │   <-- Applies strict CORS policies & secure HTTP headers
└─────────┬──────────────┘
          │
          ▼
┌────────────────────────┐
│   Zod Schema Guard     │   <-- Validates Path, Query, and Body schemas
└─────────┬──────────────┘
          │
          ▼
┌────────────────────────┐
│    Global Auth / IP    │   <-- Authenticates Principal & runs Rate Limiter
└─────────┬──────────────┘
          │
          ▼
   Route Handler
```

---

## 1. Database Layer (D1)

The database layer provides clean abstractions for Cloudflare D1 (SQLite) with automatic snake_case database row to camelCase domain entity mapping.

### Base Repository
- **File**: [`base.repository.ts`](../../backend/apps/worker-api/src/lib/db/base.repository.ts)
- **Class**: `BaseRepository<T, TCreateInput, TUpdateInput>`
- Implements standard CRUD operations (`findById`, `findAll`, `create`, `update`, `delete`, `count`).
- Protects database interactions by translating dynamic inputs into prepared SQL statements.

### Query Utilities
- **File**: [`query.utils.ts`](../../backend/apps/worker-api/src/lib/db/query.utils.ts)
- Provides `buildWhereClause()` and `buildUpdateClause()` to safely construct SQLite query filters and value bindings.
- Translates object keys dynamically: `isActive: true` -> `is_active = ?` (with `1` as binding).
- Includes mapping helpers: `toCamelCase()` and `toSnakeCase()`.

### Transaction Utilities
- **File**: [`transaction.utils.ts`](../../backend/apps/worker-api/src/lib/db/transaction.utils.ts)
- Wraps Cloudflare D1's statement batching (`db.batch()`).
- Ensures atomic transaction executions; throws a formatted `DatabaseError` if any batch operation fails.

---

## 2. Validation Layer

Enforces strict input validation at the gateway boundary.

### Reusable Validators
- **File**: [`common.validators.ts`](../../backend/apps/worker-api/src/validators/common.validators.ts)
- Exports:
  - `uuidSchema`: Matches UUID v4 and v7 patterns.
  - `emailSchema`: Validates standard email patterns, capped at 255 characters.
  - `paginationSchema`: Parses and bounds `page` and `limit` values.
  - `slugSchema`: Restricts text to lowercase kebab-case strings.

### Validation Middleware
- **File**: [`validation.middleware.ts`](../../backend/apps/worker-api/src/middleware/validation.middleware.ts)
- Evaluates request body, query parameters, and path parameters in a single middleware step.
- Gathers all errors and throws a structured `ValidationError` carrying field-level details.

---

## 3. Response Layer

Standardizes success and error payloads.

### Typings
- **File**: [`response.types.ts`](../../backend/apps/worker-api/src/types/response.types.ts)
- Models:
  - `ApiResponse<T>`: Single resource envelope.
  - `PaginatedApiResponse<T>`: Listing envelope containing a `pagination` metadata object.

### Response Helpers
- **File**: [`response.utils.ts`](../../backend/apps/worker-api/src/utils/response.utils.ts)
- Exports `sendSuccess()` and `sendPaginated()` to respond in uniform JSON envelopes.

---

## 4. Error Layer

Establishes a semantic exception hierarchy.

### Error Classes
- **File**: [`errors.types.ts`](../../backend/apps/worker-api/src/types/errors.types.ts)
- Hierarchy:
  - `BaseError` (Extends `Error` carrying status code and error code)
  - `ValidationError` (Status `422`, carries structured fields)
  - `AuthenticationError` (Status `401`, unauthenticated requests)
  - `AuthorizationError` (Status `403`, forbidden permissions)
  - `DatabaseError` (Status `500`, D1 operation failures)
  - `InternalServerError` (Status `500`, fallback for unhandled exceptions)

---

## 5. Logger Layer

Structured JSON logging ensures clear request correlation and observability on Cloudflare's logging system.

### Logger Service
- **File**: [`logger.service.ts`](../../backend/apps/worker-api/src/lib/logger/logger.service.ts)
- Emits log statements formatted as single-line JSON structures.
- Supports correlation tracking via `.child({ traceId })` scopes.

### Logging Middleware
- **File**: [`logging.middleware.ts`](../../backend/apps/worker-api/src/middleware/logging.middleware.ts)
- Logs request onset, URL parameters, method, client IP, and maps response latencies.
- Attaches the child logger instance to the request context: `c.get('logger')`.

---

## 6. Utilities Layer

Provides modular helper functions.

### Date Utilities
- **File**: [`date.utils.ts`](../../backend/apps/worker-api/src/utils/date.utils.ts)
- ISO 8601 validation (`isValidIsoDateString`), UTC string conversion, and date arithmetic.

### UUID Utilities
- **File**: [`uuid.utils.ts`](../../backend/apps/worker-api/src/utils/uuid.utils.ts)
- Fast UUID validation and UUID v4 / v7 generation.

### Pagination Utilities
- **File**: [`pagination.utils.ts`](../../backend/apps/worker-api/src/utils/pagination.utils.ts)
- Calculates SQL offset limits and maps pagination fields.

### String Utilities
- **File**: [`string.utils.ts`](../../backend/apps/worker-api/src/utils/string.utils.ts)
- Generates kebab-case URL slugs and escapes HTML special characters to prevent basic XSS injections.

---

## 7. Middleware & Configuration Layer

### Safe JSON Parser
- **File**: [`parser.middleware.ts`](../../backend/apps/worker-api/src/middleware/parser.middleware.ts)
- Pre-emptively parses JSON request bodies; prevents Workers runtime VM crashes by throwing a clean `BaseError` (400) if the body is empty or invalid.

### CORS & Security Headers
- **File**: [`app.config.ts`](../../backend/apps/worker-api/src/config/app.config.ts)
- Configures CORS methods, credentials, and allowed origins list.
- Applies strict HSTS (`max-age=63072000`), no-sniff, clickjacking, and referrer policies.
