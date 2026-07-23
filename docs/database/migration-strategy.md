# Migration Strategy — Padhaku-Core Database

This document details the database schema migration strategy for **Cloudflare D1** (SQLite) in the Padhaku Education Ecosystem.

---

## Migration Architecture

Cloudflare D1 migrations are handled using the Wrangler CLI. The migrations are executed during CI/CD execution and are promoted sequentially across environments.

```
┌────────────────┐      ┌────────────────┐      ┌────────────────┐
│  Development   │ ───> │    Staging     │ ───> │   Production   │
│  Local SQLite  │      │   Staging D1   │      │ Production D1  │
└────────────────┘      └────────────────┘      └────────────────┘
```

---

## Workflow Guidelines

### 1. Migration File Generation
Migration files are located in `migrations/` and follow a sequential, timestamp-based naming convention:
`XXXX_description.sql` (where `XXXX` is a 4-digit zero-padded incremental number, e.g., `0001_create_users_table.sql`).

To create a new migration:
```bash
npx wrangler d1 migrations create padhaku-core-db <description>
```

### 2. Local Migration Execution
For local development, migrations are applied to the local SQLite database instance:
```bash
npx wrangler d1 migrations apply padhaku-core-db --local
```

### 3. Remote Environment Execution
To apply migrations to the staging or production D1 database instances:
```bash
# Apply to Staging
npx wrangler d1 migrations apply padhaku-core-db --remote --env staging

# Apply to Production
npx wrangler d1 migrations apply padhaku-core-db --remote --env production
```

---

## High-Availability (Zero-Downtime) Migrations

To avoid downtime during deployments, Padhaku-Core follows an **Additive-Only** migration policy.

### Additive-Only Pattern
1. **Never rename columns or tables directly**.
2. **Never drop columns or tables in-use**.
3. **Adding Columns**: New columns must either be nullable or have a default value defined.
4. **Renaming/Modifying**:
   - Step 1: Add the new column with the new name.
   - Step 2: Update code to write to both columns, but read from the old one.
   - Step 3: Run a backfill migration to copy old data to new columns.
   - Step 4: Update code to read from the new column and stop writing to the old one.
   - Step 5: Remove the old column in a subsequent release.

---

## Rollback & Failure Recovery

Because SQLite does not support transactional DDL changes for all operations, migrations that fail mid-execution require careful manual or script-based recovery.

### Recovery Plan
- **Verification**: Check the D1 migrations table (`_cf_D1_migrations`) to determine which step failed.
- **Rollback script**: Execute a compensatory rollback script to revert the database schema to the last known stable state.
- **Data backups**: D1 automatically backs up the database. In the event of a catastrophic migration failure, restore the last automated snapshot before attempting another deploy.

---

## Related Documents

- [Database Blueprint (README)](./README.md)
- [Cloudflare D1 Guidelines](./cloudflare-d1-guidelines.md)
- [Database Naming Conventions](./naming-conventions.md)
- [Primary Key Strategy](./key-strategy.md)
- [Indexing Strategy](./indexing-strategy.md)
- [Audit Strategy](./audit-strategy.md)

## References

- [Cloudflare D1 Migrations Documentation](https://developers.cloudflare.com/d1/reference/migrations/)
- [Wrangler CLI Reference](https://developers.cloudflare.com/workers/wrangler/commands/#d1)

