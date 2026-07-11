# Validators Directory

## Purpose
Contains custom validator factories, validator middlewares, and helper functions that validate requests or check specific formats (e.g. syllabus standards).

## Responsibilities
- Implementing complex validations not easily represented by standard Zod schemas.
- Constructing middleware chains for semantic payload validations.

## Allowed Dependencies
- `zod` for formatting checks.
- `@/types/errors` for raising validation alerts.
- `hono` factories.

## Coding Rules
- Custom validator functions should remain pure and stateless.
- Return structured error details listing fields and violation reasons.
