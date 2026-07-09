# Shared API Contract Specification

This document defines the communication standards and payload structures for Padhaku-Core API endpoints.

---

## 1. Versioning Strategy
All APIs are versioned using URL prefix mapping to guarantee backwards compatibility:
- Production Endpoints: `/api/v1/`
- Staging and Beta Testing: `/api/v2/`
- Major version changes are only triggered by breaking schema modifications.

---

## 2. Global Response Envelope
Every response returned by Padhaku-Core endpoints must match this envelope:

```json
{
  "success": true,
  "data": {},
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable description of error.",
    "details": []
  },
  "meta": {
    "timestamp": "2026-07-09T23:00:00Z",
    "correlation_id": "req-98f98a21-98cc"
  }
}
```

- `success`: Boolean indicating operation outcome.
- `data`: Object containing payload. Must be empty if `success` is `false`.
- `error`: Object containing issue details. Must be `null` if `success` is `true`.
- `meta`: Transaction details.

---

## 3. Standard Request Guidelines
- All POST/PUT payloads must be JSON.
- Header requirements:
  - `Content-Type: application/json`
  - `Authorization: Bearer <token>`
  - `X-Correlation-ID: <uuid>`
