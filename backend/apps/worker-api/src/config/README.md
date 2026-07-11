# Config Directory

## Purpose
This directory houses all configuration definitions, environment variable validation schemas, and client config parameters.

## Responsibilities
- Parsing and validating Cloudflare Worker bindings (D1, R2, KV).
- Validating development, staging, and production environment configurations.
- Guaranteeing type-safe configuration lookups.

## Allowed Dependencies
- `zod` for parsing and validation.
- `@/types` for type bindings.
- No business logic or external API client imports are allowed.

## Coding Rules
- All environment validation must happen here via Zod.
- Configuration schemas must fail fast and output descriptive messages detailing which variable is misconfigured.
