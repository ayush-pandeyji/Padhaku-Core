# Routes Directory

## Purpose
Specifies all HTTP endpoints using Hono sub-routers, structuring the URI path hierarchies.

## Responsibilities
- Defining HTTP methods and paths.
- Applying route-scoped middlewares (e.g. role-based authorization, Zod validation).
- Mapping requests to corresponding controller methods.

## Allowed Dependencies
- `hono` router bindings.
- `@/controllers` for request delegation.
- `@/middleware` for route validation and rate limiting.

## Coding Rules
- No business logic or database queries inside route definitions.
- Group route files logically by domain (e.g. `users.routes.ts`, `content.routes.ts`).
- Keep files declarative—routing, validation schemas, and controllers are wired up here.
