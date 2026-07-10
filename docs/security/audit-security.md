# Security Audit Logging — Padhaku-Core Security

This document outlines the policies and architectural design for capturing, storing, and reviewing security-sensitive events in Padhaku-Core.

---

## Logged Security Events

The security audit log captures events that affect access permissions, authorization states, and credentials:

| Event Code | Event Name | Severity | Description |
|------------|------------|----------|-------------|
| **AUTH_LOGIN_SUCCESS** | Authentication Success | INFO | User successfully logged in and was issued a JWT. |
| **AUTH_LOGIN_FAIL** | Authentication Failure | WARN | User failed verification (password mismatch, invalid credentials). |
| **AUTH_TOKEN_REVOKED** | Token Revocation | INFO | A user's JWT ID (JTI) was blocklisted in KV. |
| **AUTHZ_DENIED** | Permission Denied | WARN | An authenticated user attempted to access a route without proper roles. |
| **KEY_ROTATION** | Secret/Key Rotation | NOTICE | An API key or JWT private key was rotated. |
| **DATA_MUTATION** | Administrative Data Change | NOTICE | An admin or agent updated platform configuration or user settings. |

---

## Audit Event Structure

Security events must include metadata to assist in incident response and post-mortem analysis:

```json
{
  "timestamp": "2026-07-10T22:03:00Z",
  "event_code": "AUTHZ_DENIED",
  "severity": "WARN",
  "actor": {
    "id": "usr_98234-jkd89",
    "type": "USER",
    "role": "student"
  },
  "resource": {
    "path": "/v1/pipeline/publish",
    "method": "POST"
  },
  "client": {
    "ip": "103.45.67.89",
    "user_agent": "Mozilla/5.0 ...",
    "cf_ray": "8a7b9c2d1e0f3a4b"
  },
  "result": "DENIED",
  "trace_id": "tr_198234-abcde"
}
```

---

## Log Integrity & Isolation

- **Read-Only Storage**: Once written to the database, security log records cannot be updated or deleted. There are no exposed DELETE/PUT endpoints on the audit resource.
- **Dedicated Table**: Security logs are written to a dedicated table (`security_audit_logs`) separate from general application logs.
- **Logpush to Archival R2**: Every 24 hours, security logs are backed up to a read-only, write-once R2 bucket with object locking enabled.

---

## Alerting & Incident Response

Hono global error handlers and validation middlewares trigger alerts when suspicious patterns are detected:

### Alerting Triggers
- **Brute Force Detection**: If `AUTH_LOGIN_FAIL` is triggered more than 5 times for a single IP address within 60 seconds, flag the IP and temporarily throttle access via KV.
- **Permission Probing**: If a single user ID triggers `AUTHZ_DENIED` more than 10 times in 10 minutes, block the user's active session and generate a critical PagerDuty alert.
- **Secret Access**: Any modification to Cloudflare secrets triggers Slack notifications to the development team channels.
