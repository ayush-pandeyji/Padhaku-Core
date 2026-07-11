# Schemas Directory

## Purpose
Acts as the single source of truth for request and response input shapes using Zod.

## Responsibilities
- Defining object parser rules for all domain endpoints.
- Defining common primitives (e.g. pagination offsets, limits, sorting keys, and date strings).

## Allowed Dependencies
- `zod` for declarations.
- No imports from controllers, services, or repositories.

## Coding Rules
- Organize schema definitions by domain feature (e.g. `users.schemas.ts`, `content.schemas.ts`).
- Reuse common schema primitives (e.g. IDs, date validations) from `common.schemas.ts`.
