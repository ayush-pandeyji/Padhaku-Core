# Repositories Directory

## Purpose
Abstracts data access patterns from database engines (D1), cache registries (KV), and blob stores (R2).

## Responsibilities
- Executing SQL scripts against Cloudflare D1 databases.
- Persisting and fetching global cache entries using Cloudflare KV.
- Downloading and uploading static educational content from/to Cloudflare R2.
- Translating low-level SQL/blob storage exceptions into typed Repository/Domain errors.

## Allowed Dependencies
- Cloudflare types (`D1Database`, `R2Bucket`, `KVNamespace`).
- `@/types` for mapping database results to strongly-typed domain interfaces.
- **Forbidden**: Hono, router parameters, controllers, services.

## Coding Rules
- Do not interpolate variables directly into queries—always utilize parameterized placeholders (`?`) to prevent SQL injections.
- Separate subdirectories by engine (`d1/`, `kv/`, `r2/`) to clarify implementation boundaries.
- Concrete repositories must implement matching interfaces declared in `@/types/repository`.
