# Middleware Architecture

![Platform](https://img.shields.io/badge/platform-Cloudflare_Workers-F38020?logo=cloudflare&logoColor=white)
![Framework](https://img.shields.io/badge/framework-Hono-E36002?logo=hono&logoColor=white)
![Status](https://img.shields.io/badge/status-Blueprint-yellow)

## Overview

Middleware in Padhaku-Core provides the **cross-cutting infrastructure** that wraps every HTTP request. It is implemented as a chain of Hono middleware functions, applied in a strict order that reflects the security and logical dependencies between concerns.

Middleware operates exclusively at the **HTTP boundary** — above the controller layer. It has access to the raw Hono context (`c`), the Cloudflare `Env` bindings, and the execution context (`ctx`). Middleware must never contain business logic or domain knowledge; it handles only infrastructure concerns.

---

## Middleware Chain Order

The sequence of middleware is deterministic and non-negotiable. Each position in the chain is chosen because it logically depends on the output of all preceding middleware.

```
Incoming Request
       │
       ▼
┌─────────────┐
│    CORS     │  1. Set CORS headers unconditionally (even for rejected requests)
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Logging   │  2. Record request metadata; attach trace ID to context
└──────┬──────┘
       │
       ▼
┌─────────────┐
│    Auth     │  3. Verify JWT; extract principal; reject if invalid
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Rate Limit  │  4. Check KV rate limit for authenticated principal
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Validation  │  5. Parse and validate request body/query against Zod schema
└──────┬──────┘
       │
       ▼
┌─────────────┐
│  Handler    │  6. Route handler (Controller)
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Logging   │  7. Record response status and duration (after handler returns)
└──────┬──────┘
       │
       ▼
  Response Sent
       │
┌─────────────┐
│   Error     │  * Global error handler: catches any thrown error from steps 3–6
└─────────────┘
```

> [!NOTE]
> The Error middleware is registered via `app.onError()` and operates as a catch-all for any unhandled error thrown anywhere in the chain — it is not a position in the linear sequence but an out-of-band handler.

---

## 1. CORS Middleware

### Purpose
Sets Cross-Origin Resource Sharing headers to allow or deny cross-origin requests from browser clients. Must execute **before all other middleware** so that preflight `OPTIONS` requests receive proper headers even when subsequent middleware would reject them.

### Position in Chain
First — before all authentication and rate limiting.

### Configuration Options

| Option | Description | Default |
|---|---|---|
| `allowedOrigins` | Array of permitted origins or `*` | `[]` (deny all by default) |
| `allowedMethods` | HTTP methods to permit | `GET, POST, PUT, PATCH, DELETE, OPTIONS` |
| `allowedHeaders` | Request headers to permit | `Content-Type, Authorization, X-Request-ID` |
| `exposedHeaders` | Response headers browsers may read | `X-Request-ID, X-RateLimit-Remaining` |
| `maxAge` | Preflight cache duration in seconds | `86400` (24 hours) |
| `credentials` | Whether to allow cookies / auth headers | `true` |

### Failure Behavior
For requests from non-allowed origins, the CORS middleware sets the `Access-Control-Allow-Origin` header to the allowed origin and lets the browser enforce the block. The middleware itself does not reject the request — CORS enforcement is client-side.

---

## 2. Logging Middleware

### Purpose
Captures structured, machine-readable logs for every HTTP request and response. Attaches a unique **Trace ID** (`X-Request-ID`) to the Hono context so that all downstream middleware and handlers can correlate their log entries to the same request.

### Position in Chain
Second — immediately after CORS, so that all subsequent middleware actions are associated with the trace ID.

### Log Entry Structure

Each request produces two log entries:

**Request log** (emitted at start of request):
```
{
  "level": "info",
  "type": "request",
  "traceId": "01J...",
  "method": "POST",
  "path": "/api/v1/content",
  "userAgent": "...",
  "ip": "...",
  "timestamp": "2026-07-10T..."
}
```

**Response log** (emitted after handler completes):
```
{
  "level": "info",
  "type": "response",
  "traceId": "01J...",
  "status": 200,
  "durationMs": 42,
  "contentLength": 1024
}
```

### Failure Behavior
Logging middleware must never cause a request to fail. If the logging operation itself throws, the error is silently swallowed and the request proceeds. Log entries are emitted via `console.log()` which is captured by Cloudflare Logpush.

---

## 3. Authentication Middleware

### Purpose
Verifies the `Authorization: Bearer <token>` header on every protected route. Extracts the authenticated principal (user ID, roles, permissions) from the validated JWT and stores it in the Hono context for downstream use.

### Position in Chain
Third — after logging (so auth failures are logged with a trace ID).

### Mechanism

1. Extract the `Authorization` header.
2. Validate the `Bearer` scheme.
3. Decode the JWT header to identify the signing algorithm.
4. Verify the JWT signature using the secret from `env.JWT_SECRET`.
5. Validate standard claims: `exp` (expiry), `iat` (issued-at), `iss` (issuer), `aud` (audience).
6. Extract `sub` (user ID), `roles`, and `permissions` from the payload.
7. Store the principal in `c.set('principal', { userId, roles, permissions })`.

### Configuration Options

| Option | Description |
|---|---|
| `publicRoutes` | Array of path patterns that bypass authentication (e.g., `/health`, `/api/v1/auth/login`) |
| `jwtSecret` | Retrieved from `env.JWT_SECRET` — never hardcoded |
| `issuer` | Expected JWT `iss` claim value |
| `audience` | Expected JWT `aud` claim value |

### Failure Behavior

| Condition | HTTP Status | Error Code |
|---|---|---|
| Missing `Authorization` header | `401 Unauthorized` | `AUTH_TOKEN_MISSING` |
| Invalid `Bearer` scheme | `401 Unauthorized` | `AUTH_SCHEME_INVALID` |
| Expired JWT (`exp` in the past) | `401 Unauthorized` | `AUTH_TOKEN_EXPIRED` |
| Invalid signature | `401 Unauthorized` | `AUTH_TOKEN_INVALID` |
| Invalid issuer or audience | `401 Unauthorized` | `AUTH_TOKEN_INVALID` |

---

## 4. Authorization Middleware

### Purpose
Enforces **Role-Based Access Control (RBAC)** for route groups that require specific roles. Authorization is checked **after** authentication — the principal must already be in the Hono context.

### Position in Chain
Applied per route group, immediately after the global auth middleware, before rate limiting.

### Mechanism

Route groups declare their required role(s). The middleware reads the principal from `c.get('principal')` and checks whether the principal's `roles` array contains at least one of the required roles.

### Failure Behavior

| Condition | HTTP Status | Error Code |
|---|---|---|
| Principal has none of the required roles | `403 Forbidden` | `AUTHZ_INSUFFICIENT_ROLE` |
| `principal` not set in context (auth skipped) | `500 Internal Server Error` | `AUTHZ_CONTEXT_MISSING` |

---

## 5. Rate Limiting Middleware

### Purpose
Prevents abuse and ensures fair usage by enforcing per-principal request rate limits using a **sliding window** algorithm backed by Cloudflare KV.

### Position in Chain
Fourth — after authentication (so limits are per-user, not per-IP where possible) and before validation (so over-limit requests are rejected before expensive validation runs).

### Algorithm: Sliding Window

The sliding window algorithm maintains a sorted list of request timestamps in KV for each principal. On each request:

1. Retrieve the timestamp list for the current window key.
2. Drop all timestamps older than `windowSizeMs`.
3. If `count >= limit`, reject the request.
4. Otherwise, append the current timestamp and store back to KV.
5. Set `X-RateLimit-Limit`, `X-RateLimit-Remaining`, and `X-RateLimit-Reset` response headers.

### Configuration Options

| Option | Description | Default |
|---|---|---|
| `windowSizeMs` | Sliding window duration in milliseconds | `60000` (1 minute) |
| `limit` | Maximum requests per window per principal | `60` |
| `keyPrefix` | KV key namespace prefix | `rl:` |
| `excludedRoutes` | Routes exempt from rate limiting | `/health`, `/ready` |

### Failure Behavior

| Condition | HTTP Status | Headers |
|---|---|---|
| Rate limit exceeded | `429 Too Many Requests` | `Retry-After: <seconds>`, `X-RateLimit-Remaining: 0` |
| KV unavailable | Continue (fail open) | Log warning; do not block request |

> [!TIP]
> Rate limiting fails **open** by design. A KV outage should degrade gracefully (no rate limiting) rather than block all traffic.

---

## 6. Validation Middleware

### Purpose
Parses and validates incoming request bodies, query parameters, and path parameters against **Zod schemas** defined in `src/schemas/`. Any request that fails schema validation is rejected before reaching the controller.

### Position in Chain
Fifth — last in the pre-handler chain. Validation runs after auth and rate limiting so that invalid requests from authenticated, non-rate-limited users are rejected with detailed error messages.

### Mechanism

Validation middleware is applied per-route (not globally) using a factory function that accepts a Zod schema:

```
validate({ body: CreateQuizSchema, query: PaginationSchema })
```

1. Parse `c.req.json()` against the body schema (if provided).
2. Parse `c.req.query()` against the query schema (if provided).
3. Parse route params against the params schema (if provided).
4. On `ZodError`: return `422 Unprocessable Entity` with structured field errors.
5. On success: attach validated data to `c.set('body', validatedBody)` etc.

### Failure Behavior

| Condition | HTTP Status | Error Code |
|---|---|---|
| Request body fails Zod validation | `422 Unprocessable Entity` | `VALIDATION_BODY_INVALID` |
| Query params fail Zod validation | `422 Unprocessable Entity` | `VALIDATION_QUERY_INVALID` |
| Content-Type is not `application/json` | `415 Unsupported Media Type` | `VALIDATION_CONTENT_TYPE` |
| Request body is not valid JSON | `400 Bad Request` | `VALIDATION_JSON_PARSE_ERROR` |

The error response body includes a structured `errors` array with per-field messages:

```json
{
  "error": {
    "code": "VALIDATION_BODY_INVALID",
    "message": "Request body validation failed",
    "errors": [
      { "field": "title", "message": "String must contain at least 3 character(s)" },
      { "field": "difficulty", "message": "Invalid enum value. Expected 'easy' | 'medium' | 'hard'" }
    ]
  }
}
```

---

## 7. Global Error Middleware

### Purpose
Acts as the **last line of defense** for any unhandled error thrown from routes, controllers, services, or other middleware. Ensures that all errors result in a well-structured JSON response rather than an opaque 500 or a Worker runtime error.

### Position in Chain
Registered via `app.onError()` — triggered out-of-band whenever an uncaught error propagates up the middleware stack.

### Error Classification and Mapping

| Error Type | HTTP Status | Behavior |
|---|---|---|
| `DomainError` (typed, known) | Determined by error `.statusCode` | Serializes `code` and `message` |
| `NotFoundError` | `404 Not Found` | Standard 404 response |
| `ValidationError` | `422 Unprocessable Entity` | Includes field-level details |
| `UnauthorizedError` | `401 Unauthorized` | No sensitive details leaked |
| `ForbiddenError` | `403 Forbidden` | No sensitive details leaked |
| `RateLimitError` | `429 Too Many Requests` | Includes `Retry-After` header |
| Unknown / generic `Error` | `500 Internal Server Error` | Logs full stack trace; returns sanitized message |

### Error Response Envelope

All error responses conform to a consistent envelope:

```json
{
  "error": {
    "code": "CONTENT_NOT_FOUND",
    "message": "The requested content item does not exist.",
    "traceId": "01J..."
  }
}
```

> [!CAUTION]
> The global error middleware must **never** expose stack traces, internal error messages, or infrastructure details in the response body. All sensitive details are logged server-side only, associated with the `traceId`.

---

## Middleware Interaction Diagram

```mermaid
sequenceDiagram
    participant C as Client
    participant CORS as CORS MW
    participant LOG as Logging MW
    participant AUTH as Auth MW
    participant RL as Rate Limit MW
    participant VAL as Validation MW
    participant H as Handler
    participant ERR as Error MW

    C->>CORS: HTTP Request
    CORS->>LOG: + CORS Headers
    LOG->>AUTH: + Trace ID
    AUTH-->>ERR: Token invalid → 401
    AUTH->>RL: + Principal
    RL-->>ERR: Limit exceeded → 429
    RL->>VAL: + Rate OK
    VAL-->>ERR: Schema invalid → 422
    VAL->>H: + Validated Body
    H-->>ERR: Domain error thrown
    H->>LOG: Response
    LOG->>C: Final Response
    ERR->>LOG: Error Response
    LOG->>C: Error Response
```

---

## Related Documents

- [Architecture Overview](./architecture.md)
- [Services](./services.md)
- [Modules](./modules.md)
- [Dependency Injection](./dependency-injection.md)

---

## References

- [Hono Middleware Documentation](https://hono.dev/docs/concepts/middleware)
- [Hono — Built-in Middleware](https://hono.dev/docs/middleware/builtin/cors)
- [Cloudflare KV — Rate Limiting Patterns](https://developers.cloudflare.com/kv/examples/rate-limiting/)
- [Zod Documentation](https://zod.dev/)
