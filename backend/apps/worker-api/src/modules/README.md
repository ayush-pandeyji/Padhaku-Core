# Modules Directory

## Purpose
Supports domain-driven development by grouping features by functional business sub-domains rather than layers.

## Responsibilities
- Implementing modules for users, content, pipeline, knowledge, and assessment.
- Isolating sub-domain logic, interfaces, routes, and controllers.

## Allowed Dependencies
- Inner layers can depend on lower-level modules (e.g. `Assessment` can read `Knowledge`), but circular sub-domain dependencies are forbidden.
- Modules must communicate through service layers, never by cross-calling repositories.

## Coding Rules
- Every module folder should follow a consistent sub-structure: `routes.ts`, `controller.ts`, `service.ts`, `repository.ts`, `types.ts`, `schemas.ts`.
- Expose the module's sub-router through an `index.ts` entry point for clean mounting in the root worker app.
