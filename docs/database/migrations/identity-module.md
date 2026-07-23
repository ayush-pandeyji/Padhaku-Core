# Identity Module Database Architecture & Migration Specification — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Module](https://img.shields.io/badge/module-Identity-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

This document provides the definitive **Database Architecture, Security Specification, and Migration Execution Guide** for the **Identity Module** of Padhaku-Core. It details the table purposes, entity relationships, security principles, index rationales, migration execution sequence (`0001` through `0007`), reverse rollback teardown order, known limitations, and future scaling pathways.

---

## Architecture & Module Purpose

The Identity Module establishes unified account management, Role-Based Access Control (RBAC), session revocation, and API key management across all products in the Padhaku Education Ecosystem (web, mobile, administrative portals).

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      IDENTITY MODULE ENTITY MAP                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  [users] ◄──────┐ (1:N)                                                 │
│    │            ├── [sessions] (User auth & device sessions)            │
│    │            └── [api_keys] (Developer & service tokens)            │
│    │                                                                    │
│    ├── (N:M via user_roles) ──────► [roles]                             │
│                                       │                                 │
│                                       └── (N:M via role_permissions)    │
│                                              │                          │
│                                              ▼                          │
│                                       [permissions]                     │
│                                                                         │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Detailed Table Explanations & Relationships

### 1. `users` (`0001_create_users.sql`)
- **Purpose**: Root account entity storing core user attributes, status flags, locale preferences, and soft deletion state.
- **Relationships**:
  - `1:N` with `sessions` (`ON DELETE CASCADE`).
  - `1:N` with `api_keys` (`ON DELETE CASCADE`).
  - `N:M` with `roles` via `user_roles` (`ON DELETE CASCADE`).

### 2. `roles` (`0002_create_roles.sql`)
- **Purpose**: Defines system RBAC roles (`super_admin`, `platform_admin`, `content_admin`, `content_reviewer`, `teacher`, `student`, `parent`).
- **Relationships**:
  - `N:M` with `users` via `user_roles` (`ON DELETE CASCADE`).
  - `N:M` with `permissions` via `role_permissions` (`ON DELETE CASCADE`).

### 3. `permissions` (`0003_create_permissions.sql`)
- **Purpose**: Primitive security capability capabilities formatted as `<resource>:<action>` (e.g. `users:read`, `content:publish`).
- **Relationships**: `N:M` with `roles` via `role_permissions` (`ON DELETE CASCADE`).

### 4. `role_permissions` (`0004_create_role_permissions.sql`)
- **Purpose**: Junction mapping capabilities to roles.
- **Primary Key**: Composite `PRIMARY KEY (role_id, permission_id)`.

### 5. `user_roles` (`0005_create_user_roles.sql`)
- **Purpose**: Junction mapping roles to user accounts.
- **Primary Key**: Composite `PRIMARY KEY (user_id, role_id)`.

### 6. `sessions` (`0006_create_sessions.sql`)
- **Purpose**: Client auth session state, device audit metadata, and token revocation.
- **Relationships**: Many-to-one with `users` (`user_id` FK -> `users(id)` `ON DELETE CASCADE`).

### 7. `api_keys` (`0007_create_api_keys.sql`)
- **Purpose**: Developer API access keys and service-to-service authentication tokens.
- **Relationships**: Many-to-one with `users` (`owner_id` FK -> `users(id)` `ON DELETE CASCADE`).

---

## Security & OWASP Best Practices

1. **Non-Enumerable Primary Keys**: All primary keys (`id`) use 36-character UUID v4 strings generated at the Worker edge, preventing sequential account enumeration attacks.
2. **Refresh Token Hashing**: Plaintext refresh tokens are NEVER stored in D1. The `sessions` table stores only the SHA-256 hash (`refresh_token_hash`).
3. **API Key Hash & Prefix Separation**: Raw API key secrets are returned exactly once upon creation. D1 stores only a display prefix (`key_prefix`, e.g. `pk_live_`) and SHA-256 hash (`key_hash`).
4. **Soft Delete PII Isolation**: `users.email` and `users.phone` use partial unique indexes (`WHERE deleted_at IS NULL`), permitting account re-registration while isolating deleted PII records.
5. **No Password Hashes in Core User Table**: Password authentication hashes belong to dedicated auth credential providers (e.g. Workers Auth / Firebase Auth integration), keeping `users` clean.

---

## Index Rationales & D1 Optimization

Every index in the Identity Module is explicitly justified to avoid unnecessary D1 write amplification:

| Table | Index Name | Indexed Columns | Business Rationale & Purpose |
|---|---|---|---|
| `users` | `uq_users_email` | `(email)` WHERE `deleted_at IS NULL` | Instant email login seek; prevents duplicate active registration. |
| `users` | `uq_users_phone` | `(phone)` WHERE `phone IS NOT NULL AND deleted_at IS NULL` | Sub-millisecond OTP verification seek. |
| `users` | `idx_users_status_created` | `(status, created_at)` | Supports administrative status filtering sorted by date. |
| `roles` | `uq_roles_slug` | `(slug)` | Instant RBAC role lookup during authorization checks. |
| `permissions` | `uq_permissions_key` | `(key)` | Instant capability verification during middleware permission checks. |
| `permissions` | `idx_permissions_module` | `(module)` | Administrative query listing all permissions in a domain. |
| `role_permissions` | `idx_role_permissions_perm` | `(permission_id)` | Reverse index to query all roles containing a given permission. |
| `user_roles` | `idx_user_roles_role` | `(role_id)` | Reverse index to query all users assigned a specific role. |
| `sessions` | `idx_sessions_user_status` | `(user_id, is_revoked, expires_at)` | Composite index for instant session validation on API requests. |
| `sessions` | `idx_sessions_token_hash` | `(refresh_token_hash)` | Rapid token refresh seek. |
| `api_keys` | `idx_api_keys_hash` | `(key_hash)` | Instant API key authentication seek on incoming requests. |
| `api_keys` | `idx_api_keys_owner` | `(owner_id)` | Developer dashboard query listing owned keys. |

---

## Sequential Execution & Rollback Teardown Order

### 1. Forward Migration Execution Sequence
Apply migrations sequentially (`0001` through `0007`) to satisfy parent table dependencies before child FK constraints:

```bash
# Execute Identity Module migrations against local D1
npx wrangler d1 migrations apply padhaku-core-db --local

# Apply Seed Data
npx wrangler d1 execute padhaku-core-db --local --file=./seed/0001_roles.sql
npx wrangler d1 execute padhaku-core-db --local --file=./seed/0002_permissions.sql
npx wrangler d1 execute padhaku-core-db --local --file=./seed/0003_admin_role.sql
```

### 2. Reverse Rollback Teardown Order
To teardown or roll back the Identity Module, execute `DROP TABLE` statements in **exact reverse order** (`0007` down to `0001`) to respect foreign key constraints:

```sql
-- Reverse Teardown Execution Script
PRAGMA foreign_keys = ON;

DROP TABLE IF EXISTS api_keys;         -- Step 7 (References users)
DROP TABLE IF EXISTS sessions;         -- Step 6 (References users)
DROP TABLE IF EXISTS user_roles;       -- Step 5 (References users & roles)
DROP TABLE IF EXISTS role_permissions; -- Step 4 (References roles & permissions)
DROP TABLE IF EXISTS permissions;      -- Step 3 (No FK dependencies)
DROP TABLE IF EXISTS roles;            -- Step 2 (No FK dependencies)
DROP TABLE IF EXISTS users;            -- Step 1 (Root Identity Table)
```

---

## Known Limitations & Future Extensions

### Known Limitations
1. **D1 Single-Writer Queueing**: High-frequency concurrent writes to `sessions` (e.g. updating `last_active_at` on every request) can cause `SQLITE_BUSY` locks. `last_active_at` updates must be throttled to 15-minute windows in Hono middleware.
2. **Hard Limit on DB Size**: D1 databases have a 10 GB limit per instance. `sessions` records older than 30 days must be purged automatically by scheduled cron Workers.

### Future Extensions
- **Multi-Tenant Organization Roles**: Extending `user_roles` with `organization_id` for B2B institutional college deployments.
- **Passkey / WebAuthn Credentials**: Adding a `user_passkeys` credential table for biometric login support.

---

## References

- [Padhaku-Core Database Testing Checklist](../testing/identity-module-checklist.md)
- [Padhaku-Core Physical Database Design](../physical-design.md)
- [Padhaku-Core Index Strategy](../index-strategy.md)
- [Padhaku-Core Database Blueprint](../README.md)
