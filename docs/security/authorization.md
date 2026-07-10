# Authorization

> **Security Blueprint** · Padhaku-Core Platform

![Status](https://img.shields.io/badge/status-active-brightgreen) ![Layer](https://img.shields.io/badge/layer-authz-blue) ![Model](https://img.shields.io/badge/model-RBAC-purple)

---

## Overview

Authorization in Padhaku-Core is the process of determining **what an authenticated principal is permitted to do**. Authentication (covered in [authentication.md](./authentication.md)) establishes *who* is making a request; authorization establishes *whether* that principal is allowed to perform the requested action on the requested resource.

The platform implements **Role-Based Access Control (RBAC)** as its primary authorization model, layered with **product-scoped isolation** and **resource-level ownership checks** for fine-grained access decisions. Authorization is enforced exclusively in Cloudflare Workers — no client-side access decisions are trusted.

---

## Authorization Model

### Primary Model: RBAC

Every principal (user or service) is assigned a role. Every operation is associated with one or more required permissions. A principal may perform an operation if and only if their role grants the required permission.

```
Principal → Role → Permissions → Allowed Operations
```

Full role and permission definitions are documented in [rbac.md](./rbac.md).

### Secondary Model: Product-Scoped Isolation

Roles are scoped to a specific product. A `teacher` role in Padhaku Portal does not grant any permissions within Padhaku Juniors. Product isolation is enforced by comparing the `product_id` claim in the JWT against the target product of the requested resource.

### Tertiary Model: Resource-Level Ownership

For some resources (e.g., a student's own lesson progress), access is further constrained by ownership. A `student` may read their own progress records but not those of another student, even though both share the `student` role.

---

## Permission Check Flow

```mermaid
flowchart TD
    A[Inbound Request] --> B{Auth Middleware\nJWT / API Key present?}
    B -- No --> Z1[401 Unauthorized]
    B -- Yes --> C{Token valid?\nSignature · Expiry · Issuer}
    C -- No --> Z1
    C -- Yes --> D[Extract Principal\nrole · product_id · sub]
    D --> E{Product-scope check\nDoes product_id match\ntarget resource?}
    E -- Mismatch --> Z2[403 Forbidden\nProduct scope violation]
    E -- Match --> F{Permission check\nDoes role grant\nrequired permission?}
    F -- No --> Z3[403 Forbidden\nInsufficient permissions]
    F -- Yes --> G{Resource-level check\nIf applicable:\nownership or shared access?}
    G -- Denied --> Z3
    G -- Allowed --> H[Route Handler executes]
    H --> I[Response returned to client]

    Z1 --> L[Security event logged]
    Z2 --> L
    Z3 --> L
```

Each step is enforced in Hono middleware before the request reaches the route handler. A failure at any stage short-circuits the request pipeline and returns the appropriate HTTP error code.

---

## Middleware Stack Order

Authorization middleware must be applied in the following sequence:

| Order | Middleware | Responsibility |
|---|---|---|
| 1 | `authMiddleware` | Validates JWT/API Key, attaches principal to context |
| 2 | `productScopeMiddleware` | Verifies `product_id` matches target product |
| 3 | `requirePermission(perm)` | Checks role against required permission |
| 4 | `ownershipMiddleware` | Validates resource ownership (where applicable) |
| 5 | Route Handler | Executes business logic |

Middleware is composed via Hono's `app.use()` and applied per-route or per-route-group. No route handler may be registered without at minimum `authMiddleware` and `requirePermission`.

---

## Resource-Level Authorization

Resource-level authorization governs access to **specific instances** of a resource type. It operates after role-level permission checks pass.

### Ownership Rules

| Resource | Owner | Who Else May Access |
|---|---|---|
| Student progress record | The student (`sub`) | `teacher` (same product), `parent` (linked parent relationship), `product_admin` |
| Draft content | Content creator (`sub`) | `product_admin`, `super_admin` |
| Published content | N/A (public within product) | Any authenticated user with `content:read` permission |
| User account | The user (`sub`) | `product_admin`, `super_admin` |
| Agent execution log | N/A | `agent_service` (own logs), `super_admin` |

### Implementation Pattern

Resource ownership is verified by loading the resource from D1 and comparing the stored `owner_id` (or equivalent) against the principal's `sub` claim. If the check fails, a `403 Forbidden` is returned regardless of role-level permissions.

---

## Agent Authorization

Hermes agents and background services authenticate using API Keys rather than JWTs. Their authorization model differs from human user authorization:

| Attribute | Human User | Agent / Service |
|---|---|---|
| Identity source | JWT (`sub` claim) | API Key (key ID) |
| Role | User role (e.g., `teacher`) | `agent_service` (fixed) |
| Product scope | From JWT `product_id` | From API Key scope definition |
| Resource ownership | User owns specific records | Agent does not own records; acts on behalf of configured scope |
| Audit trail | User activity log | Agent action log (distinct table) |

Agents **never** inherit or impersonate a human user's role. An agent performing actions on behalf of a user does so with its own `agent_service` permissions and records both the agent identity and the target user identity in the audit log.

---

## Product-Level Authorization

Padhaku-Core serves multiple products from a single backend. Product-level authorization ensures complete data isolation between products:

```mermaid
graph LR
    subgraph JWT["JWT Claims"]
        aud["aud: portal"]
        pid["product_id: prod_portal_v1"]
    end

    subgraph Request["Incoming Request"]
        endpoint["/portal/api/courses"]
    end

    subgraph Check["Product Scope Check"]
        match{product_id\nmatches\ntarget product?}
    end

    JWT --> Check
    Request --> Check
    match -- Yes --> proceed[Proceed to\npermission check]
    match -- No --> deny[403 Forbidden]
```

Product boundaries are enforced at the middleware level. Database queries in D1 always include a `product_id` filter; this acts as a defence-in-depth measure even if middleware checks were to fail.

---

## Audit Trail for Authorization Decisions

All authorization decisions — both grants and denials — are logged to the security audit log. This enables:

- Detection of privilege escalation attempts
- Identification of misconfigured permissions
- Compliance reporting for educational data regulations

### Logged Fields per Authorization Decision

| Field | Description |
|---|---|
| `timestamp` | ISO 8601 UTC timestamp of the decision |
| `event_type` | `authz.granted` or `authz.denied` |
| `actor_id` | Principal's `sub` (user) or API Key ID (service) |
| `actor_type` | `user` or `service` |
| `actor_role` | Role at time of decision |
| `product_id` | Product in scope |
| `resource_type` | Type of resource being accessed |
| `resource_id` | Specific resource identifier (if applicable) |
| `required_permission` | Permission that was checked |
| `result` | `granted` or `denied` |
| `denial_reason` | Specific denial code (if denied) |
| `ip_address` | Client IP (or Cloudflare CDN IP if proxied) |

See [audit-security.md](./audit-security.md) for the complete audit logging specification.

---

## Authorization Anti-Patterns

The following patterns are explicitly prohibited:

| Anti-Pattern | Risk | Correct Approach |
|---|---|---|
| Client-side permission checks as the only guard | Trivially bypassed | Always enforce server-side in Worker middleware |
| Trusting user-supplied role in request body | Privilege escalation | Role is always extracted from verified JWT claims |
| Skipping product-scope check for "internal" APIs | Cross-product data leak | All APIs enforce product-scope, including internal routes |
| Granting `super_admin` to service accounts | Blast radius too large | Service accounts use scoped `agent_service` role |
| Permanent admin sessions (no token expiry) | Long-lived stolen session | All tokens have mandatory expiry; no exceptions |

---

## Related Documents

- [authentication.md](./authentication.md) — How principals prove their identity
- [rbac.md](./rbac.md) — Role hierarchy and permission matrix
- [jwt.md](./jwt.md) — JWT claims and validation details
- [api-keys.md](./api-keys.md) — Service account authorization via API Keys
- [audit-security.md](./audit-security.md) — Authorization event audit logging

---

## References

- [OWASP Access Control Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Access_Control_Cheat_Sheet.html)
- [NIST RBAC Standard (SP 800-162)](https://csrc.nist.gov/publications/detail/sp/800-162/final)
- [Hono Middleware Documentation](https://hono.dev/docs/guides/middleware)
