# Types Directory

## Purpose
Declares strongly-typed TypeScript contracts, models, interfaces, and environment variable bindings.

## Responsibilities
- Specifying worker bindings, request custom variables, and context types.
- Specifying repository interfaces, ensuring data-access inversion of control.
- Defining entity types (User, Quiz, ContentItem, etc.).

## Allowed Dependencies
- Built-in TS/JS and Cloudflare-specific types (e.g. `D1Database`).
- **Forbidden**: No logic, no external packages, no classes (except custom Exception classes inside `errors.types.ts`).

## Coding Rules
- Organize files clearly: `domain/` for business entities, `api/` for request/response bodies, `repository/` for data retrieval contracts.
- Custom domain exceptions are defined inside `errors.types.ts`.
