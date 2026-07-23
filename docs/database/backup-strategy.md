# Backup & Disaster Recovery Strategy — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Layer](https://img.shields.io/badge/layer-backup%20strategy-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

This document defines the **Backup Architecture, Disaster Recovery (DR) Plan, and Restore Validation Protocol** for Padhaku-Core. Database backups protect against catastrophic cloud failures, accidental data corruption, failed deployment migrations, and malicious data loss.

This document details Cloudflare D1 automated point-in-time snapshots, manual Wrangler export procedures, backup frequencies across environments, Recovery Time Objectives (RTO), Recovery Point Objectives (RPO), and restore verification procedures.

---

## Purpose

The purpose of this document is to:
1. Guarantee data resilience and zero data loss for production educational records.
2. Establish formal RPO (< 15 mins) and RTO (< 1 hour) metrics.
3. Define step-by-step CLI recovery protocols for production outages.
4. Automate daily SQL export backups stored in isolated Cloudflare R2 buckets.
5. Provide validation procedures to verify snapshot restore integrity.

---

## Scope

This strategy applies to all database environments (`dev`, `staging`, `prod`) and storage buckets in the Padhaku Education Ecosystem.

---

## Architecture Notes

### Recovery Target Metrics

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    DISASTER RECOVERY TARGET METRICS                     │
├──────────────────────────────────────┬──────────────────────────────────┤
│ Metric                               │ Target Threshold                 │
├──────────────────────────────────────┼──────────────────────────────────┤
│ Recovery Point Objective (RPO)       │ < 15 Minutes                     │
│ Recovery Time Objective (RTO)        │ < 60 Minutes (1 Hour)            │
│ Automated D1 Snapshot Frequency      │ Continuous / Continuous Points   │
│ External R2 SQL Export Frequency     │ Daily @ 01:00 UTC                │
│ Backup Snapshot Retention            │ 30 Days                          │
└──────────────────────────────────────┴──────────────────────────────────┘
```

---

## Technical Backup Protocols

---

### 1. Cloudflare D1 Automated Point-in-Time Snapshots

Cloudflare D1 automatically captures periodic points-in-time database snapshots.
- **Continuous Backups**: D1 maintains automated continuous point-in-time recovery state for production databases.
- **Retention**: Snapshots are retained for 30 days automatically by Cloudflare infrastructure.

---

### 2. Daily Automated SQL Export (Wrangler -> R2)

In addition to D1 internal snapshots, an automated scheduled GitHub Action / Cloudflare Cron Worker executes a daily full database export stored in a secondary R2 backup bucket (`padhaku-db-backups`):

```bash
# Automated Daily Export Execution Command
npx wrangler d1 export padhaku-core-db --remote --env=production --output=./backups/d1_prod_$(date +%Y%m%d_%H%M%S).sql
```

1. SQL export file is compressed using Gzip (`d1_prod_20260723_010000.sql.gz`).
2. Uploaded to isolated R2 backup bucket (`padhaku-db-backups`) with object lock enabled (WORM — Write Once Read Many).
3. Old backup files deleted after 30 days via R2 bucket lifecycle rules.

---

## Disaster Recovery & Restore Protocol

In the event of a production database failure, data corruption, or catastrophic migration failure:

### Step 1: Declare Maintenance Mode
Trigger global maintenance mode in Cloudflare Workers to block incoming user writes:

```bash
# Toggle maintenance mode setting
npx wrangler d1 execute padhaku-core-db --remote --command="UPDATE system_settings SET value_json = '{\"enabled\": true}' WHERE key = 'maintenance_mode';"
```

### Step 2: Identify Recovery Snapshot
List available Wrangler D1 snapshots or fetch the latest R2 SQL export file:

```bash
# List available automated D1 snapshots
npx wrangler d1 backups list padhaku-core-db --remote
```

### Step 3: Execute Restoration

#### Option A: Restore from D1 Automated Snapshot
```bash
# Restore specific snapshot ID
npx wrangler d1 backups restore padhaku-core-db <backup_id> --remote
```

#### Option B: Restore from R2 SQL Export File
```bash
# Restore from daily SQL export dump
npx wrangler d1 execute padhaku-core-db --remote --file=./backups/d1_prod_20260723_010000.sql
```

### Step 4: Validate Restoration Integrity
Execute integrity verification queries before removing maintenance mode:

```sql
-- Restore Validation Queries
SELECT COUNT(*) FROM users;
SELECT COUNT(*) FROM quiz_attempts;
SELECT MAX(created_at) FROM audit_log;
```

### Step 5: Resume Platform Traffic
Disable maintenance mode to resume live student traffic.

---

## Best Practices

1. **Test Restores Monthly**: Never assume backups work without performing simulated restores in `staging`.
2. **Enable Object Lock on R2 Backups**: Protect daily SQL export files against accidental or malicious deletion.
3. **Automate Pre-Deployment Backups**: Always trigger a manual SQL export before applying production Wrangler migrations.

---

## Common Mistakes

1. **Untested Backups**: Discovering a backup file is corrupt only during a live production outage.
2. **Missing Pre-Migration Snapshots**: Applying DDL migrations without exporting a rollback SQL snapshot first.
3. **Storing Backups in the Same Cloud Account**: Storing backups without offsite/secondary bucket isolation.

---

## References

- [Cloudflare D1 Backups & Disaster Recovery Guide](https://developers.cloudflare.com/d1/platform/backups/)
- [Wrangler CLI D1 Commands](https://developers.cloudflare.com/workers/wrangler/commands/#d1)
- [Padhaku-Core Migration Policy](./migration-policy.md)
