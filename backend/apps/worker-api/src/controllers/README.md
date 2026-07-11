# Controllers Directory

## Purpose
Acts as the entry interface for client requests, converting incoming HTTP payloads into calls to the core services layer.

## Responsibilities
- Parsing parameters, headers, and query variables from the Hono context.
- Delegating execution to the appropriate service.
- Serializing service results to JSON and assigning HTTP status codes.

## Allowed Dependencies
- `hono` types.
- `@/services` to trigger business logic.
- `@/types` for data interfaces.

## Coding Rules
- Controllers must never execute business rules or database queries directly.
- Constructors should accept services (Dependency Injection) to keep controllers unit-testable.
- Controllers should translate domain-specific errors (e.g. `NotFoundError`) to correct HTTP statuses.
