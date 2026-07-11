# Middleware Directory

## Purpose
Contains cross-cutting Hono middlewares that execute along the HTTP request/response pipeline.

## Responsibilities
- Implementing request telemetry (Request IDs, Response Time).
- Implementing structured JSON logging.
- Parsing and validating JWTs (Authentication).
- Implementing KV-backed sliding window rate limiting.
- Formatting global error envelopes.

## Allowed Dependencies
- `hono` and Hono middleware factory modules.
- `@/types` and `@/schemas` for context typing and payload validation.
- Keep dependency on external databases minimal (rate limit utilizes KV only).

## Coding Rules
- Middleware must serve infrastructure concerns only (no business features).
- Error boundaries must sanitize outputs to avoid leaking stack traces or internal secrets.
- Logging and rate limiting must fail-open to safeguard application availability.
