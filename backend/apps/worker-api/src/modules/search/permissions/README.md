# 🔐 Enterprise Search Permission Engine

The Permission Engine evaluates the visibility of search result matches returned by search providers for the requesting user, acting as a post-filter to enforce RBAC and organizational multi-tenant segregation.

---

## Permission Flow

```
                      Search Service
                            │
                            ▼ (Iterates candidate results)
                    Permission Engine
           ┌────────────────┼────────────────┐
           ▼                ▼                ▼
   PermissionContext  PermissionRules  PermissionPolicies
           │                │                │
           └────────────────┼────────────────┘
                            ▼
                    PermissionDecision
                            │
                     [ALLOW / DENY]
```

---

## Pluggable Policy Architecture

Instead of hardcoded role checks, the engine delegates verification to registry-managed `PermissionPolicy` instances:

* **StudentPolicy**: Restricts access to published content, public/assigned academic scopes (matching semester, branch, college, university), or own bookmarks.
* **TeacherPolicy**: Allows viewing published files, own drafts, assignments, notes, and quiz structures.
* **ModeratorPolicy**: Grants access to pend review queues and approved documents.
* **AdminPolicy**: Bypasses visibility filters.
* **AIAgentPolicy**: Restricts access to approved/published content matching the agent's target platform scope.

---

## Decision Lifecycle

Evaluations are processed in the following order:

1. **Global Rules Execution**: Checks tenant isolation rules. If a tenant ID mismatch occurs, evaluates immediately to `DENY`.
2. **Policy Selection**: Resolves policy by user role.
3. **Policy Evaluation**: The active policy calculates the `PermissionDecision`:
   * `ALLOW`: Document is visible.
   * `DENY`: Document is hidden.
   * `REQUIRES_ROLE`: Visibility depends on additional roles.
   * `REQUIRES_AUTH`: Visibility requires authentication.

---

## Role Matrix

| Scope / Visibility | Guest | Student | Teacher | Moderator | Admin | AI Agent |
|---|---|---|---|---|---|---|
| **Public** | ALLOW | ALLOW | ALLOW | ALLOW | ALLOW | ALLOW |
| **Authenticated** | DENY | ALLOW | ALLOW | ALLOW | ALLOW | ALLOW |
| **Students Only** | DENY | ALLOW | ALLOW | ALLOW | ALLOW | ALLOW |
| **Teachers Only** | DENY | DENY | ALLOW | ALLOW | ALLOW | DENY |
| **Private** | DENY | DENY | DENY | ALLOW (Review) | ALLOW | DENY |
| **Draft (Own)** | DENY | DENY | ALLOW | ALLOW (Review) | ALLOW | DENY |
| **Draft (Other)** | DENY | DENY | DENY | ALLOW (Review) | ALLOW | DENY |

---

## Future ABAC Migration

* **Contextual & Attribute-Based Access Control**: `PermissionContext` is structured to support attribute mappings (e.g. IP ranges, subscription tier licenses, or temporal limitations) which policies can inspect dynamically.
