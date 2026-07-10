# Role-Based Access Control (RBAC)

> **Security Blueprint** · Padhaku-Core Platform

![Status](https://img.shields.io/badge/status-active-brightgreen) ![Layer](https://img.shields.io/badge/layer-authz-blue) ![Model](https://img.shields.io/badge/model-RBAC-purple)

---

## Overview

Padhaku-Core's Role-Based Access Control system defines a structured hierarchy of roles, each associated with a precise set of permissions. Every principal (human user or machine service) is assigned exactly one role per product scope. Permissions are additive and non-negotiable — they are defined at the platform level and cannot be overridden at runtime without a code change and deployment.

This document is the authoritative source for role definitions, permission grants, and the role assignment process.

---

## Role Catalogue

### `super_admin`

Platform-wide administrator with unrestricted access across all products, all tenants, and all operations. This role is reserved for core platform engineers and must never be assigned to end users or service accounts.

- **Assignable to:** Platform engineers only
- **Product scope:** All products
- **Session policy:** 24-hour maximum session; mandatory MFA

### `product_admin`

Administrator for a specific product (Portal or Juniors). Can manage all content, users, and configuration within their assigned product scope. Cannot access other products' data.

- **Assignable to:** Product owners, senior educators
- **Product scope:** Single product (product-scoped)
- **Session policy:** Standard 15-min access token, 7-day refresh

### `teacher`

Educator with content creation, publication, and student management capabilities within their assigned product. Cannot manage other teachers or access platform configuration.

- **Assignable to:** Teaching staff
- **Product scope:** Single product
- **Session policy:** Standard

### `student`

Learner with read access to published content and write access to their own progress and submissions. Cannot access other students' records.

- **Assignable to:** Enrolled learners
- **Product scope:** Single product
- **Session policy:** Standard; under-13 sessions subject to parental consent requirements (COPPA / DPDP)

### `parent`

Guardian with read access to their linked child's progress records. Cannot modify content or access other children's data.

- **Assignable to:** Verified parent/guardian of an enrolled student
- **Product scope:** Single product
- **Session policy:** Standard

### `agent_service`

Machine principal for Hermes agents, cron workers, and internal integration services. Cannot perform human-user operations. All actions are logged with agent identity.

- **Assignable to:** Internal service accounts only; not human users
- **Product scope:** Per API Key configuration
- **Session policy:** API Key-based; no token expiry (key rotation enforced every 90 days)

### `read_only`

Restricted read-access role for analytics consumers, auditors, and external monitoring integrations. No write, delete, or administrative capabilities.

- **Assignable to:** Analytics tools, auditors
- **Product scope:** Per assignment
- **Session policy:** Standard or API Key

---

## Permission Definitions

| Permission | Description |
|---|---|
| `content:read` | View published and draft content |
| `content:write` | Create and edit draft content |
| `content:publish` | Publish or unpublish content |
| `content:delete` | Permanently delete content |
| `user:read` | View user profiles and metadata |
| `user:manage` | Create, update, deactivate user accounts |
| `user:delete` | Permanently delete user accounts |
| `progress:read:own` | Read own progress and submission records |
| `progress:read:all` | Read any user's progress records |
| `progress:write` | Create or update progress records |
| `config:read` | View product configuration |
| `config:manage` | Modify product configuration |
| `api_key:manage` | Create, rotate, and revoke API Keys |
| `audit:read` | View security and activity audit logs |
| `agent:execute` | Trigger and manage agent executions |
| `agent:read` | View agent execution logs and status |
| `billing:read` | View billing and subscription information |
| `billing:manage` | Modify subscription and billing details |

---

## Permission Matrix

A ✅ indicates the role is granted the permission. A ❌ indicates access is explicitly denied.

| Permission | `super_admin` | `product_admin` | `teacher` | `student` | `parent` | `agent_service` | `read_only` |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| `content:read` | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ |
| `content:write` | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ |
| `content:publish` | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| `content:delete` | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `user:read` | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ |
| `user:manage` | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `user:delete` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `progress:read:own` | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| `progress:read:all` | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ |
| `progress:write` | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| `config:read` | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ✅ |
| `config:manage` | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `api_key:manage` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `audit:read` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `agent:execute` | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | ❌ |
| `agent:read` | ✅ | ✅ | ❌ | ❌ | ❌ | ✅ | ✅ |
| `billing:read` | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| `billing:manage` | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |

> **Note on `parent` / `progress:read:own`:** A `parent` principal may read progress records belonging to their *linked child* only. This is enforced via a resource-level ownership check (parent–child relationship stored in D1) in addition to the role check. Refer to [authorization.md](./authorization.md) for the resource-level authorization model.

---

## Role Hierarchy

```mermaid
graph TD
    SA[super_admin\nAll permissions · All products]
    PA[product_admin\nAll permissions · Scoped to product]
    T[teacher\nContent + student management · Scoped]
    S[student\nOwn progress · Read published content]
    P[parent\nLinked child progress · Read only]
    AS[agent_service\nDefined operations · API Key scoped]
    RO[read_only\nRead-only · Scoped]

    SA --> PA
    PA --> T
    T --> S
    PA --> P
    SA --> AS
    SA --> RO
```

`super_admin` is the apex role and inherits all permissions of all roles. Role inheritance is **conceptual** for documentation purposes — in implementation, permissions are looked up directly from the role's permission set, not by traversing a hierarchy chain at runtime. This avoids inheritance bugs and simplifies auditing.

---

## Product-Scoped Roles

With the exception of `super_admin`, all roles are product-scoped. A user may hold different roles in different products:

| User | Portal Role | Juniors Role |
|---|---|---|
| Priya Sharma | `teacher` | `read_only` |
| Rahul Mehta | `product_admin` | ❌ (no access) |
| System Agent A | `agent_service` | `agent_service` |

Product-scoped roles are enforced via the `product_id` claim in the JWT (for users) or the API Key's scope configuration (for services). A single JWT grants access to one product only; cross-product access requires a `super_admin`-issued cross-product token (for exceptional cases only, not standard operations).

---

## Role Assignment Process

Role assignment follows a least-privilege, approval-based workflow:

```mermaid
flowchart LR
    A[Requester submits\nrole assignment request] --> B[Product Admin\nreviews request]
    B -- Rejected --> C[Requester notified]
    B -- Approved for\nnon-admin roles --> D[Role assigned\nin D1 user record]
    B -- Admin-level role\nrequested --> E[super_admin\napproval required]
    E -- Approved --> D
    E -- Rejected --> C
    D --> F[Assignment logged\nto audit trail]
    F --> G[User notified\nof new role]
```

**Rules:**
- `student` and `parent` roles are assigned automatically upon account creation / parental consent flow.
- `teacher` roles are assigned by `product_admin` upon staff onboarding.
- `product_admin` roles require `super_admin` approval.
- `super_admin` roles require a second `super_admin` to approve (dual-control).
- `agent_service` roles are assigned only through the API Key provisioning process (see [api-keys.md](./api-keys.md)).
- No role self-assignment is permitted under any circumstances.

---

## Role Audit and Review Schedule

All role assignments are logged in the security audit trail. In addition, a periodic review process ensures roles remain appropriate:

| Review | Frequency | Responsible Party | Scope |
|---|---|---|---|
| Active `super_admin` list review | Monthly | Founding engineers | Confirm all super_admins are current employees |
| `product_admin` list review | Quarterly | super_admin | Confirm all product_admins are in active roles |
| `teacher` list review | Per academic term | product_admin | Remove leavers, confirm current staff |
| `agent_service` key rotation check | Every 90 days | Platform team | Ensure all API Keys are within rotation policy |
| Stale account audit | Monthly | Automated + product_admin | Disable accounts inactive for 90+ days |

Role review outputs are documented and retained for 1 year as part of the compliance audit trail.

---

## Related Documents

- [authorization.md](./authorization.md) — How permissions are enforced at runtime
- [authentication.md](./authentication.md) — How roles are carried in JWT claims
- [api-keys.md](./api-keys.md) — Service account (`agent_service`) key management
- [audit-security.md](./audit-security.md) — Role change audit logging

---

## References

- [NIST SP 800-162 — Guide to RBAC](https://csrc.nist.gov/publications/detail/sp/800-162/final)
- [OWASP Authorization Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
