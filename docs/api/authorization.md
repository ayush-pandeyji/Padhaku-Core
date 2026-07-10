# API Authorization Specifications

This document defines the Role-Based Access Control (RBAC) structures, user role hierarchies, and endpoint permission gates for the Padhaku Ecosystem.

---

## 1. Overview
Authorization defines what an authenticated user or agent is permitted to do. We enforce RBAC scopes at the Cloudflare Worker routing layer before forwarding requests to database resources.

## 2. Purpose
To prevent unauthorized access, enforce least-privilege security across client groups, and define standard operations scopes.

## 3. Scope
Applied to all routes and resources in Padhaku-Core.

---

## 4. Role Hierarchy & Permission Models

We define seven distinct roles:

```
[STUDENT] ────► [FACULTY] ────► [REVIEWER] ────► [ADMIN]
                                                      ▲
[AGENT] ──────────────────────────────────────────────┘
```

### 4.1 Role Definitions
*   `STUDENT`: Can read published notes, attempt quizzes, and view personal engagement statistics.
*   `FACULTY`: Can draft quizzes, upload textbook assets, and request new lesson materials.
*   `REVIEWER`: Can audit drafts, run validator runs, and approve content in review queues.
*   `ADMIN`: Full access to configure tenants, manage API Keys, and trigger rollbacks.
*   `AGENT`: Automated system actors (e.g. `quiz-agent`). Scopes are restricted to their functional domains.
*   `DEVELOPER`: Integration users with access to sandboxed testing tools.

### 4.2 Standard API Scopes
*   `quizzes:read`: View published quiz runs.
*   `quizzes:write`: Create or modify draft quiz structures.
*   `reviews:approve`: Sign off on reviews in queues.
*   `users:admin`: Modify user profiles and role scopes.

---

## 5. Route Gate Mappings

| Route | Method | Required Scope | Permitted Roles |
| :--- | :--- | :--- | :--- |
| `/v1/quizzes` | `GET` | `quizzes:read` | `STUDENT`, `FACULTY`, `REVIEWER`, `ADMIN` |
| `/v1/quizzes` | `POST` | `quizzes:write` | `FACULTY`, `ADMIN`, `AGENT` |
| `/v1/reviews/:id/approve` | `POST` | `reviews:approve` | `REVIEWER`, `ADMIN` |
| `/v1/users/:id/role` | `PUT` | `users:admin` | `ADMIN` |

---

## 6. Examples

### Authorization Verification Flow (Worker level)
1.  **Extract JWT Claims**: Decode token, retrieve `roles: ["STUDENT"]`.
2.  **Route Match Check**: Request maps to `POST /v1/quizzes`.
3.  **Evaluate Permission**: `POST /v1/quizzes` requires `quizzes:write` (permitted to `FACULTY`, `ADMIN`, `AGENT`).
4.  **Result**: Access denied. Return `403 Forbidden` response.

---

## 7. Best Practices & Design Considerations
*   **Fail-Closed Authorization**: By default, all new routes require `ADMIN` scope unless explicitly mapped to lesser roles.
*   **Scopes in JWTs**: Keep token sizes minimal by referencing high-level role tags in JWTs, resolving detailed permission arrays inside Workers.

---

## 8. Future Improvements
*   **Fine-Grained ABAC (Attribute-Based Access Control)**: Restrict faculty access based on tenant bindings (e.g., VTU professors can only edit VTU syllabus directories).

---

## 9. Related Documents
*   [docs/api/authentication.md](file:///a:/GitHub/Padhaku-Core/docs/api/authentication.md): Authentication specifications.
*   [docs/api/error-handling.md](file:///a:/GitHub/Padhaku-Core/docs/api/error-handling.md): Error status codes.
