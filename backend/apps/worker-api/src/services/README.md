# Services Directory

## Purpose
Contains the core business logic, workflows, and use cases of Padhaku-Core. It represents the framework-independent domain layer.

## Responsibilities
- Implementing complex business rules and validations.
- Orchestrating multi-repository operations (transactions/coordination).
- Formatting and preparing inputs for external AI systems (Gemini).
- Raising domain-specific typed errors.

## Allowed Dependencies
- `@/repositories` (interfaces only) for storage requests.
- `@/types` for domain models and data shapes.
- Other shared services (e.g. `AIService`, `NotificationService`).
- **Forbidden**: Hono, HTTP headers, request/response context.

## Coding Rules
- Every service method must be async, returning a Promise.
- Dependency injection is manual via the constructor; classes must depend on repository *interfaces* instead of concrete bindings.
- Must be 100% testable using mock repositories and mock external services.
