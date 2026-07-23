# Audit Strategy — Padhaku-Core Database

This document outlines the database audit logging strategy, detailing how operations, modifications, and access events are recorded and stored for compliance, debugging, and security verification.

---

## Audit Objectives

- **Accountability**: Track who made modifications (admins, teachers, students, or autonomous AI agents).
- **Traceability**: Follow content items from initial request through the validation stages to publication.
- **Compliance**: Adhere to educational data privacy standards regarding data manipulation and access control.

---

## Logged Operations

The following data manipulation events must be audited:

| Category | Action | Source | Trigger |
|----------|--------|--------|---------|
| Content | Create, Update, Delete, Publish | Users / Agents | Service mutation |
| Pipeline | Validate, Reject, Dedup-Check | AI Agents | Pipeline worker |
| Security | Login, Role Upgrade, Access Denied | Auth Middleware | Request lifecycle |
| Configuration | Binding change, Secret updates | Admin CLI | Wrangler execution |

---

## Audit Event Structure

Each audit log entry is represented by the following conceptual schema:

- `id` (UUID): Unique event identifier.
- `timestamp` (UTC ISO-8601): Exact date and time of the event.
- `actor_id` (UUID/String): ID of the user or system agent performing the operation.
- `actor_type` (Enum): `USER`, `AGENT`, or `SYSTEM`.
- `action` (Enum): `CREATE`, `READ`, `UPDATE`, `DELETE`, `PUBLISH`, `VALIDATE`.
- `target_type` (String): Entity class being modified (e.g., `quiz_questions`, `notes`).
- `target_id` (UUID): ID of the entity instance being modified.
- `before_state` (JSON): State of the object before mutation (null for creation).
- `after_state` (JSON): State of the object after mutation (null for deletion).
- `metadata` (JSON): Contextual request properties (IP address, trace ID, Worker version).

---

## Storage & Archival Tiering

Audit logs are tiered based on age to balance query latency with Cloudflare storage costs:

```
┌────────────────┐      ┌────────────────┐      ┌────────────────┐
│  Hot Tier (D1)  │ ───> │ Cold Tier (R2) │ ───> │  Cold Archival  │
│  Last 90 Days  │      │  Last 365 Days │      │    Deleted     │
└────────────────┘      └────────────────┘      └────────────────┘
```

1. **Hot Storage (Cloudflare D1)**:
   - Audit logs for the last **90 days** are kept in D1 tables to enable rapid query access from the admin dashboards.
2. **Cold Storage (Cloudflare R2)**:
   - Logs older than 90 days are extracted via scheduled cron Workers, compressed into JSON Lines (JSONL) format, and archived to R2.
3. **Retention**:
   - R2 archives are automatically deleted after **365 days** via bucket lifecycle policies, unless marked for compliance retention.

---

## Privacy & Security

- **PII Stripping**: Never write plaintext passwords, emails, names, or contact info in the `before_state`/`after_state` payloads. Use system IDs only.
- **Encryption**: Log archives exported to R2 must be encrypted at rest.
- **Immutability**: The audit log table in D1 is write-only. It has no corresponding update or delete controller routes.

---

## Related Documents

- [Database Blueprint (README)](./README.md)
- [Database Domain Architecture](./domains.md)
- [Primary Key Strategy](./key-strategy.md)
- [Database Naming Conventions](./naming-conventions.md)
- [Cloudflare D1 Guidelines](./cloudflare-d1-guidelines.md)
- [Migration Strategy](./migration-strategy.md)
- [Future Expansion](./future-expansion.md)

## References

- [Cloudflare D1 Documentation](https://developers.cloudflare.com/d1/)
- [Cloudflare R2 Bucket Lifecycle Policies](https://developers.cloudflare.com/r2/buckets/object-lifecycles/)

