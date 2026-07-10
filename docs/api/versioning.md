# API Versioning Specifications

This document defines the REST API versioning guidelines, deprecation workflows, migration schedules, and backward-compatibility standards for the Padhaku Ecosystem.

---

## 1. Overview
API versioning preserves system stability. It allows developers to release updates and modify models without breaking live frontend installations or client integrations.

## 2. Purpose
To specify standard rules for introducing major changes, deprecating old endpoints, and managing API version transitions.

## 3. Scope
Applies to all HTTP paths under Padhaku subdomains.

---

## 4. URL Versioning Strategy
*   **Default Pattern**: Version tags are prefixed in the URL path (e.g. `/v1/`, `/v2/`).
*   **Version Definitions**:
    *   `/v1/`: Active production API. Standard data contracts are guaranteed to be stable.
    *   `/v2/`: Beta/Staging testing. Under development, subject to changes based on trials.
*   **Major Updates**: A major version change (e.g. `/v1/` to `/v2/`) is triggered when changing response schemas, deleting API fields, or modifying validation parameters.

---

## 5. Deprecation & Lifecycle Policy

To phase out old API versions:

```
[Active Version] ──► [Deprecation Notice (Sunset Header)] ──► [Archived] ──► [End-of-Life]
```

1.  **Sunset Notice**: Add deprecation warning logs. Add a `Sunset: <Date>` and `Link: <OIDC_Doc>` header to response payloads.
2.  **Migration Window**: Allow at least **90 days** for frontend clients to transition to the new endpoint versions.
3.  **Archived**: Route returns warnings but continues to function in sandboxes.
4.  **End-of-Life (EOL)**: Stop routing traffic. Return `410 Gone` responses.

---

## 6. Examples

### Sunset Warning Header Payload
When a client requests a deprecated `/v1/quizzes` path, the Worker returns:
```
Status: 200 OK
Sunset: Wed, 11 Nov 2026 23:59:59 GMT
Link: <https://api.padhaku.com/docs/api/v2/quizzes>; rel="successor-version"
```

---

## 7. Best Practices & Design Considerations
*   **Additions are Non-Breaking**: Adding a new optional field or a new endpoint to `/v1/` is non-breaking. It does not trigger a major version change.
*   **Contract Isolation**: Ensure client apps pin their API requests to major versions (e.g., requesting `/v1/quizzes` instead of unpinned `/quizzes`), preventing runtime errors on client updates.

---

## 8. Related Documents
*   [docs/api/response-format.md](file:///a:/GitHub/Padhaku-Core/docs/api/response-format.md): Payload envelopes.
*   [docs/api/error-handling.md](file:///a:/GitHub/Padhaku-Core/docs/api/error-handling.md): 410 Gone error mapping.
