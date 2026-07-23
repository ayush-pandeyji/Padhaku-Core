# Database Migration Policy & DDL Release Strategy — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-migration%20policy-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

This document defines the **Database Migration Policy and Zero-Downtime DDL Release Guidelines** for Cloudflare D1 in Padhaku-Core. Database migrations modify table structures, indexes, and constraints in production. Because SQLite does not support transactional DDL for all operations (e.g. `ALTER TABLE DROP COLUMN`), migrations require strict ordering, zero-downtime additive patterns, and explicit rollback recovery procedures.

This document details migration file naming, execution workflows, zero-downtime additive policies, deployment environment promotion pipelines (`dev` -> `staging` -> `prod`), and release verification checklists.

---

## Purpose

The purpose of this document is to:
1. Guarantee zero downtime during database schema deployments.
2. Standardize migration file naming and version control conventions.
3. Enforce an **Additive-Only** migration policy for zero-downtime schema evolution.
4. Establish environment promotion flows across `dev`, `staging`, and `prod` D1 instances.
5. Provide rollback procedures for failed Wrangler migration executions.

---

## Scope

This policy applies to all schema migrations and Wrangler CLI operations in the Padhaku Education Ecosystem.

---

## Architecture Notes

### Migration Execution Environment Pipeline

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    ENVIRONMENT PROMOTION PIPELINE                       │
├───────────────────┬───────────────────┬───────────────────┬─────────────┤
│ Stage             │ Target Database   │ Wrangler Binding  │ Trigger     │
├───────────────────┼───────────────────┼───────────────────┼─────────────┤
│ 1. Local Dev      │ Local SQLite      │ `--local`         │ Developer CLI│
│ 2. Staging        │ D1 Staging DB     │ `--env staging`   │ PR Merge CI │
│ 3. Production     │ D1 Production DB  │ `--env production`│ Release Tag │
└───────────────────┴───────────────────┴───────────────────┴─────────────┘
```

---

## Technical Migration Guidelines & Policies

---

### 1. Migration File Naming & Version Control

Migration files reside in `migrations/` and follow a strict 4-digit incremental sequential prefix:

```
migrations/
  ├── 0001_initial_core_schema.sql
  ├── 0002_add_user_locale_columns.sql
  ├── 0003_create_quiz_attempts_indexes.sql
  └── 0004_add_ai_jobs_queue.sql
```

#### Generation Command
```bash
# Create a new sequential migration file
npx wrangler d1 migrations create padhaku-core-db <description_snake_case>
```

---

### 2. Zero-Downtime Additive-Only DDL Policy (Mandatory)

To prevent downtime and API errors when deploying new worker code alongside database changes, schema migrations MUST follow an **Additive-Only Pattern**:

#### Additive Rules
1. **Never Rename Columns or Tables Directly**: Renaming a column immediately breaks active running Worker instances executing the old code.
2. **Never Drop Active Columns or Tables**: Deleting a column currently queried by running Workers causes fatal SQL errors.
3. **New Columns Must Be Nullable or Have Defaults**: New columns added to existing tables must either be `NULLABLE` or carry an explicit `DEFAULT` value.

#### Multi-Step Deprecation Workflow (Renaming/Removing Columns)
```
Step 1: Apply Migration adding new column `new_col` (Nullable or Default).
Step 2: Deploy Worker Code updating service logic to write to both `old_col` & `new_col`, but read from `old_col`.
Step 3: Run asynchronous backfill migration copying data from `old_col` to `new_col`.
Step 4: Deploy Worker Code updating service logic to read from `new_col` and stop writing to `old_col`.
Step 5: Apply subsequent Migration dropping `old_col` after verification.
```

---

### 3. Execution Commands Across Environments

```bash
# 1. Apply local migration for development
npx wrangler d1 migrations apply padhaku-core-db --local

# 2. Apply remote staging migration
npx wrangler d1 migrations apply padhaku-core-db --remote --env staging

# 3. Apply remote production migration (Requires Release Approval)
npx wrangler d1 migrations apply padhaku-core-db --remote --env production
```

---

### 4. Rollback & Failure Recovery

If a Wrangler migration fails mid-execution on production D1:

1. **Check Migrations History Table**:
   ```sql
   SELECT * FROM _cf_D1_migrations ORDER BY id DESC LIMIT 5;
   ```
2. **Execute Compensatory Migration**: Apply a compensatory additive migration file reversing the broken changes.
3. **Emergency Snapshot Restore**: If catastrophic table corruption occurred, execute a snapshot restore from D1 automated backups or R2 daily SQL dumps (see [Backup Strategy](./backup-strategy.md)).

---

## Pre-Release Migration Checklist

- [ ] Migration file uses 4-digit sequential prefix (`XXXX_description.sql`).
- [ ] Tested locally via `npx wrangler d1 migrations apply --local`.
- [ ] Validated on `staging` D1 database instance.
- [ ] All new columns are `NULLABLE` or carry explicit `DEFAULT` values.
- [ ] Backup SQL export executed prior to production release.
- [ ] No `ALTER TABLE RENAME` or direct `DROP COLUMN` commands present.

---

## Best Practices

1. **Schema Changes Are Additive**: Always add new columns with defaults; never drop live columns.
2. **Test Migrations in Staging**: Always run and validate migrations on staging D1 before production promotion.
3. **Automate Pre-Deployment Backups**: Trigger a manual SQL export before running remote production migrations.

---

## Common Mistakes

1. **Breaking Renames**: Executing `ALTER TABLE RENAME COLUMN` on a live production table, crashing running Workers.
2. **Missing Defaults**: Adding a `NOT NULL` column without a `DEFAULT` value to a populated table.
3. **Out-of-Order Migration Files**: Creating migration files with duplicate or out-of-sequence number prefixes.

---

## References

- [Cloudflare D1 Migrations Documentation](https://developers.cloudflare.com/d1/reference/migrations/)
- [Wrangler CLI Reference](https://developers.cloudflare.com/workers/wrangler/commands/#d1)
- [Padhaku-Core Backup Strategy](./backup-strategy.md)
