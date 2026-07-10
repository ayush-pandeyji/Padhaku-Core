# Padhaku REST API Contract Specifications

Welcome to the centralized API Contract Specifications vault for the **Padhaku Ecosystem**. This directory is the single source of truth for REST payloads, status codes, routes, and verification checks.

---

## 1. Overview
The Padhaku API contracts define the data structures exchanged between frontends (Portal, Juniors, Mobile Apps, Dashboards) and backend services (Cloudflare Workers running Hono). 

## 2. Purpose
To establish consistent interface schemas, ensure version compatibility across updates, and automate schema verification at the Cloudflare edge.

## 3. Scope
Governs all HTTP requests and responses passing through the domain and subdomains of the Padhaku Ecosystem.

---

## 4. Directory Map & Architecture

Every document in this directory contains a dedicated design specification:

| Specification Document | Purpose |
| :--- | :--- |
| [architecture.md](file:///a:/GitHub/Padhaku-Core/docs/api/architecture.md) | Cloudflare Edge Worker responsibilities, D1 database rules, and R2 file uploads. |
| [authentication.md](file:///a:/GitHub/Padhaku-Core/docs/api/authentication.md) | JWT structures, administrative API key parameters, and session scopes. |
| [authorization.md](file:///a:/GitHub/Padhaku-Core/docs/api/authorization.md) | RBAC permissions, role definitions, and access rules. |
| [versioning.md](file:///a:/GitHub/Padhaku-Core/docs/api/versioning.md) | URL version parameters (e.g. `/v1/`), deprecation, and compatibility terms. |
| [pagination.md](file:///a:/GitHub/Padhaku-Core/docs/api/pagination.md) | Cursor and offset pagination structures, filters, and sort configurations. |
| [error-handling.md](file:///a:/GitHub/Padhaku-Core/docs/api/error-handling.md) | Global error code listings, HTTP status mappings, and retry strategies. |
| [rate-limiting.md](file:///a:/GitHub/Padhaku-Core/docs/api/rate-limiting.md) | Rate bounds per client IP, worker scopes, and response headers. |
| [webhooks.md](file:///a:/GitHub/Padhaku-Core/docs/api/webhooks.md) | Payload structures and SHA256 validation signatures. |
| [response-format.md](file:///a:/GitHub/Padhaku-Core/docs/api/response-format.md) | Success/failure JSON envelopes and metadata arrays. |
| [request-format.md](file:///a:/GitHub/Padhaku-Core/docs/api/request-format.md) | Request headers, content constraints, and date conventions. |
| [id-conventions.md](file:///a:/GitHub/Padhaku-Core/docs/api/id-conventions.md) | Prefix-bound ULID rules per data model. |

---

## 5. Examples

### Standard Edge Request/Response Execution Cycle
*   **Request URL**: `https://api.padhaku.com/v1/quizzes/q_01HGP281W4`
*   **Request Headers**:
    ```
    Content-Type: application/json
    Authorization: Bearer <JWT_Token>
    X-Correlation-ID: req-b472851a-7b2c
    ```
*   **Response Status**: `200 OK`
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "id": "q_01HGP281W4",
        "subject": "Electrical Engineering",
        "topic": "Resonance",
        "status": "PUBLISHED"
      },
      "error": null,
      "meta": {
        "timestamp": "2026-07-10T14:20:00Z",
        "correlation_id": "req-b472851a-7b2c"
      }
    }
    ```

---

## 6. Best Practices & Design Conventions
1.  **Plural Resource Naming**: Paths must use lowercase plural nouns (e.g. `/v1/quizzes`, `/v1/assignments`).
2.  **UTC ISO 8601 Timestamps**: All datetime parameters must use the format `YYYY-MM-DDTHH:mm:ssZ` in UTC.
3.  **Stateless Request Routing**: Ensure that no worker route maintains local server-memory states. All session states must map to JWT values or KV caches.

---

## 7. Future Improvements
*   **OpenAPI 3.1 Code-Gen Triggers**: Automatically generate Swagger specs and compile frontend TypeScript SDKs on every API contract merge.
*   **API Sandbox Testing Hooks**: Mock backend interfaces to let frontend developers verify client interactions without starting local D1 instances.

---

## 8. Related Documents
*   [docs/vision.md](file:///a:/GitHub/Padhaku-Core/docs/vision.md): High-level product and business context.
*   [docs/roadmap.md](file:///a:/GitHub/Padhaku-Core/docs/roadmap.md): Timeline for future features.
