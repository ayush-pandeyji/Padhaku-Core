# Identity Module Database Migration Guide — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Module](https://img.shields.io/badge/module-Identity-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

This document provides the **Migration Execution and Architecture Guide** for the **Identity Module** of Padhaku-Core. It details the table purposes, relationship cardinalities, indexing strategy, sequential migration execution ordering, and rollback procedures for migrations `0001` through `0007` on Cloudflare D1.

---

## Migration Inventory & Sequential Execution Order

Migrations in Padhaku-Core must be applied sequentially. Dependee tables (`users`, `roles`, `permissions`) are created prior to dependent junction tables (`role_permissions`, `user_roles`) and session/key stores (`sessions`, `api_keys`).

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    IDENTITY MODULE MIGRATION SEQUENCING                     │
├──────┬───────────────────────────────┬──────────────────────────────────────┤
│ Step │ Migration File                │ Target Entity / Purpose              │
├──────┼───────────────────────────────┼──────────────────────────────────────┤
│ 1    │ `0001_create_users.sql`       │ Root `users` identity table          │
│ 2    │ `0002_create_roles.sql`       │ RBAC `roles` definitions             │
│ 3    │ `0003_create_permissions.sql` │ System `permissions` primitives      │
│ 4    │ `0004_create_role_permissions.sql` │ Junction `role_permissions`     │
│ 5    │ `0005_create_user_roles.sql`  │ Junction `user_roles`                │
│ 6    │ `0006_create_sessions.sql`    │ Client `sessions` & refresh tokens   │
│ 7    │ `0007_create_api_keys.sql`    │ Developer `api_keys` & service tokens│
└──────┴───────────────────────────────┴──────────────────────────────────────┘
```

---

## Detailed Table Explanations & Architecture

### 1. `users` (Migration `0001_create_users.sql`)
- **Purpose**: Root account identity table storing credentials, status flags, locale settings, and soft delete state across all Padhaku products.
- **Indexes**:
  - `uq_users_email`: Unique partial index on active emails (`WHERE deleted_at IS NULL`).
  - `uq_users_phone`: Unique partial index on active phone numbers (`WHERE phone IS NOT NULL AND deleted_at IS NULL`).
  - `idx_users_status_created`: Composite index `(status, created_at)` for admin dashboard filtering.

### 2. `roles` (Migration `0002_create_roles.sql`)
- **Purpose**: Role-Based Access Control (RBAC) definitions (`super_admin`, `teacher`, `student`, `content_admin`).
- **Indexes**: `uq_roles_slug` on `(slug)` for unique machine identifier seeks.

### 3. `permissions` (Migration `0003_create_permissions.sql`)
- **Purpose**: Fine-grained capability definitions formatted as `<resource>:<action>` (e.g. `questions:create`, `users:read`).
- **Indexes**:
  - `uq_permissions_key`: Unique index on `(key)`.
  - `idx_permissions_module`: Index on `(module)` for domain capability listing.

### 4. `role_permissions` (Migration `0004_create_role_permissions.sql`)
- **Purpose**: Many-to-many junction mapping permissions to roles.
- **Keys**: Composite Primary Key `(role_id, permission_id)`.
- **Integrity**: `ON DELETE CASCADE` on foreign keys `role_id` and `permission_id`.

### 5. `user_roles` (Migration `0005_create_user_roles.sql`)
- **Purpose**: Many-to-many junction mapping roles to users.
- **Keys**: Composite Primary Key `(user_id, role_id)`.
- **Integrity**: `ON DELETE CASCADE` on foreign keys `user_id` and `role_id`.

### 6. `sessions` (Migration `0006_create_sessions.sql`)
- **Purpose**: Active authentication session management, client User-Agent tracking, and SHA-256 refresh token hashes.
- **Integrity**: `ON DELETE CASCADE` on `user_id` -> `users(id)`.
- **Indexes**:
  - `idx_sessions_user_status`: Composite index `(user_id, is_revoked, expires_at)` for sub-millisecond session validation.
  - `idx_sessions_token_hash`: Index on `(refresh_token_hash)` for token refresh authentication.

### 7. `api_keys` (Migration `0007_create_api_keys.sql`)
- **Purpose**: Developer API keys and internal service tokens.
- **Integrity**: `ON DELETE CASCADE` on `owner_id` -> `users(id)`.
- **Indexes**:
  - `idx_api_keys_hash`: Index on `(key_hash)` for fast API authentication seeks.
  - `idx_api_keys_owner`: Index on `(owner_id)` for key management dashboards.

---

## Execution Commands

### Local Development Execution
```bash
# Execute Identity Module migrations against local SQLite D1
npx wrangler d1 migrations apply padhaku-core-db --local
```

### Staging Environment Promotion
```bash
# Execute Identity Module migrations against Staging D1 database
npx wrangler d1 migrations apply padhaku-core-db --remote --env staging
```

### Production Release Promotion
```bash
# Execute Identity Module migrations against Production D1 database
npx wrangler d1 migrations apply padhaku-core-db --remote --env production
```

---

## Rollback & Failure Recovery

1. **Transaction Isolation**: Each migration file executes in an implicit atomic SQLite transaction. If a statement fails, SQLite rolls back that individual file.
2. **Compensatory Rollback Scripts**: If a deployed migration requires rollback in staging/production, apply a compensatory additive migration file rather than manually editing previously executed SQL files.
3. **Verification**:
   ```sql
   -- Verify applied migrations table in D1
   SELECT * FROM _cf_D1_migrations ORDER BY id DESC LIMIT 10;
   ```

---

## References

- [Padhaku-Core Entity Specifications Directory](../entities/README.md)
- [Padhaku-Core Identity Domain Specification](../entities/users.md)
- [Padhaku-Core Database Blueprint](../README.md)
