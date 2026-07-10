# API Key Management

> **Security Blueprint** · Padhaku-Core Platform

![Status](https://img.shields.io/badge/status-active-brightgreen) ![Layer](https://img.shields.io/badge/layer-service--auth-blue) ![Rotation](https://img.shields.io/badge/rotation-90--day-orange)

---

## Overview

API Keys are the authentication mechanism for **non-human machine principals** in Padhaku-Core: Hermes agents, background cron workers, CLI scripts, and any internal integration that performs service-to-service requests. Unlike JWT-based user authentication, API Keys are long-lived credentials managed through a formal provisioning and rotation process.

This document covers the key format, storage policy, scoping model, rotation schedule, revocation procedure, and emergency protocols.

---

## Purpose and Scope

API Keys are issued exclusively to machine principals. They must never be issued to human users for interactive access. If a human needs programmatic access to the API, they should use the standard JWT authentication flow.

| Use Case | Appropriate Auth | Notes |
|---|---|---|
| Hermes agent calling internal APIs | API Key | Agent has `agent_service` role |
| Cron worker syncing course data | API Key | Scoped to specific operations |
| CLI script for content migration | API Key | Time-limited; revoked after task |
| External partner integration | API Key | Product-scoped; lowest necessary permissions |
| Gemini AI callback webhook | API Key | Scoped to AI event endpoints only |
| Human user accessing the app | JWT | Never use API Key for interactive users |

---

## Key Format

All API Keys issued by Padhaku-Core follow a structured format to enable immediate identification and environment classification:

```
padhaku-sk-{environment}-{random-32-alphanumeric}
```

### Format Components

| Component | Description | Example |
|---|---|---|
| `padhaku-sk` | Constant prefix — identifies this as a Padhaku service key | `padhaku-sk` |
| `{environment}` | Environment scope: `dev`, `stg`, or `prd` | `prd` |
| `{random-32-alphanumeric}` | Cryptographically random 32-character string | `K7mX2pQr9wNvL4tYcD8jHs3bGfEa6nUz` |

**Full example:** `padhaku-sk-prd-K7mX2pQr9wNvL4tYcD8jHs3bGfEa6nUz`

The structured prefix enables:
- Secret scanning tools to detect leaked keys in code repositories and CI logs.
- Immediate environment identification if a key is exposed.
- Unambiguous distinction from other credential types (e.g., Gemini API keys).

---

## Key Storage Policy

### Server-Side Storage

API Keys are **never stored in plaintext** on the server. Upon key creation:

1. The full key is displayed to the requester **once** and cannot be retrieved again.
2. A **SHA-256 hash** of the key is stored in Cloudflare D1.
3. An associated **key record** in D1 stores metadata (key ID, created_by, scope, expiry, status).

```
D1 Table: api_keys
─────────────────────────────────────────────────────────────────
key_id          TEXT PRIMARY KEY   -- Unique key identifier (ulid)
key_hash        TEXT NOT NULL      -- SHA-256 of the raw key value
key_prefix      TEXT NOT NULL      -- First 12 chars (for identification)
name            TEXT NOT NULL      -- Human-readable label
created_by      TEXT NOT NULL      -- Creator's user ID
environment     TEXT NOT NULL      -- dev | stg | prd
product_scope   TEXT               -- Comma-separated product IDs
allowed_ops     TEXT               -- Comma-separated permission names
expires_at      INTEGER            -- Unix timestamp; mandatory
last_used_at    INTEGER            -- Updated on each use
revoked         INTEGER DEFAULT 0  -- 0 = active, 1 = revoked
revoked_by      TEXT               -- Revoker's user ID (if revoked)
revoked_at      INTEGER            -- Revocation timestamp (if revoked)
─────────────────────────────────────────────────────────────────
```

### Client-Side Storage

API Keys must be stored by the consuming service as a **Cloudflare Secret** (`wrangler secret put API_KEY`). They must never be:

- Committed to source control (`.env`, configuration files, hardcoded strings)
- Stored in plaintext in any persistent storage
- Logged or printed in full (only the prefix may appear in logs)
- Shared between services (each service receives its own key)

---

## Key Scoping

Every API Key is issued with an explicit scope that constrains what the key holder may do. Scope is enforced at the authorization middleware layer in addition to key validation.

### Scope Dimensions

| Dimension | Description | Example Values |
|---|---|---|
| Environment | Which deployment environment the key is valid in | `dev`, `stg`, `prd` |
| Product scope | Which products the key may access | `prod_portal_v1`, `prod_juniors_v1` |
| Allowed operations | Which permissions the key grants | `content:read`, `agent:execute` |
| Expiry | Hard expiry date — mandatory; maximum 90 days | `2026-10-10T00:00:00Z` |

### Least-Privilege Scoping

Keys must be scoped to the minimum set of operations required for the service's function. Key issuers must challenge any key request that includes `user:manage`, `config:manage`, or `audit:read` — these are elevated permissions that require explicit justification.

---

## Key Rotation Policy

All API Keys have a **mandatory maximum lifetime of 90 days**. Keys approaching expiry are flagged in the automated key audit report sent to the platform team 14 days before expiry.

| Key Category | Rotation Frequency | Rotation Method |
|---|---|---|
| Production service keys | Every 90 days (maximum) | Automated reminder + manual rotation |
| Staging / development keys | Every 180 days or on team member offboarding | Manual rotation |
| Post-incident keys | Immediately upon incident closure | Emergency rotation procedure |
| Offboarded-team-member keys | Immediately upon offboarding | Emergency rotation procedure |

### Standard Rotation Procedure

```mermaid
flowchart LR
    A[Platform team receives\n14-day expiry reminder] --> B[Engineer generates\nnew API Key]
    B --> C[New key set as\nCloudflare Secret on target Worker]
    C --> D[Target Worker redeployed\nto pick up new key]
    D --> E[Old key remains valid\nfor 24-hour grace period]
    E --> F[Old key revoked\nafter grace period]
    F --> G[Rotation event logged\nto audit trail]
```

---

## Key Revocation

### Immediate Revocation

Keys can be revoked immediately via two mechanisms:

1. **D1 flag update:** Set `revoked = 1` in the `api_keys` table. The key validation middleware checks this flag on every request.
2. **KV blocklist:** Add the `key_id` to the `API_KEY_BLOCKLIST` KV namespace with no TTL (permanent until manual removal).

The KV blocklist is the primary real-time revocation mechanism; the D1 flag provides durable persistence and audit evidence.

### Revocation Triggers

| Trigger | Response Time | Action |
|---|---|---|
| Planned rotation | Within 90 days | Revoke after grace period |
| Team member offboarding | Immediate | Revoke all keys owned by the individual |
| Key compromise suspected | Immediate | Emergency revocation (see below) |
| Service decommissioned | Immediate | Revoke all keys associated with the service |
| Security audit finding | Within 24 hours | Revoke affected keys; issue replacements |

---

## Key Audit Log

Every use of an API Key is logged to the security audit trail. This enables:

- Detection of anomalous access patterns (unusual times, unexpected endpoints)
- Forensic analysis following a security incident
- Compliance reporting for educational data regulations

### Logged Fields per API Key Use

| Field | Description |
|---|---|
| `timestamp` | ISO 8601 UTC timestamp |
| `key_id` | Key identifier (not the key value) |
| `key_prefix` | First 12 characters of the key (for identification without exposing the key) |
| `service_name` | Name of the calling service (from key metadata) |
| `endpoint` | HTTP method and path requested |
| `result` | `allowed` or `denied` |
| `denial_reason` | Specific reason if denied (scope mismatch, revoked, expired) |
| `ip_address` | Source IP of the request |
| `worker_name` | Name of the Cloudflare Worker that processed the request |

---

## Emergency Key Rotation Procedure

When a key is suspected or confirmed to be compromised, the following procedure must be executed immediately, regardless of time of day:

### Step 1 — Immediate Revocation (< 5 minutes)

1. Identify the compromised key by key ID or prefix.
2. Add `key_id` to the `API_KEY_BLOCKLIST` KV namespace (takes effect within seconds).
3. Set `revoked = 1` in D1 `api_keys` table.
4. Log a `SECURITY.KEY_COMPROMISED` event to the audit trail.

### Step 2 — Impact Assessment (< 30 minutes)

1. Query the API Key usage log for all requests made with the compromised key.
2. Identify the time window of potential misuse (from `last_known_safe_time` to revocation).
3. Assess which resources were accessed and whether any data exfiltration occurred.

### Step 3 — Replacement Key Issuance (< 1 hour)

1. Generate a new API Key with identical scope to the revoked key.
2. Deploy the new key as a Cloudflare Secret to the affected Worker.
3. Redeploy the Worker.
4. Verify service operates normally with the new key.

### Step 4 — Post-Incident Review (within 48 hours)

1. Document the incident: how the key was compromised, impact assessment, remediation actions.
2. Review whether the compromised key's scope was correctly sized (over-scoped keys increase blast radius).
3. Update key storage practices if the compromise vector was client-side mishandling.
4. Share incident summary with the platform team.

---

## Related Documents

- [authentication.md](./authentication.md) — JWT authentication for human users
- [authorization.md](./authorization.md) — How API Key scopes map to authorization decisions
- [rbac.md](./rbac.md) — `agent_service` role definition and permissions
- [secret-management.md](./secret-management.md) — How API Keys are stored as Cloudflare Secrets
- [audit-security.md](./audit-security.md) — API Key usage audit logging

---

## References

- [Cloudflare Workers Secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
- [OWASP API Security Top 10](https://owasp.org/API-Security/editions/2023/en/0x00-header/)
- [NIST SP 800-57 — Key Management Guidelines](https://csrc.nist.gov/publications/detail/sp/800-57-part-1/rev-5/final)
