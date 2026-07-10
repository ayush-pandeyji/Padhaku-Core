# Authentication

> **Security Blueprint** · Padhaku-Core Platform

![Status](https://img.shields.io/badge/status-active-brightgreen) ![Layer](https://img.shields.io/badge/layer-auth-blue) ![Runtime](https://img.shields.io/badge/runtime-Cloudflare%20Workers-orange)

---

## Overview

Padhaku-Core employs a dual-authentication model tailored to two distinct actor classes: **human users** (students, teachers, admins, parents) who authenticate via short-lived JWT access tokens, and **machine principals** (agents, cron jobs, internal services) that authenticate via scoped API Keys. This separation ensures that a compromised user session cannot escalate to service-level access, and vice versa.

All authentication logic executes within Cloudflare Workers — there is no dedicated authentication microservice. The Hono middleware stack intercepts and validates credentials on every inbound request before the request reaches any route handler.

---

## Authentication Strategies

### 1. JWT Authentication (Human Users)

JSON Web Tokens are the primary authentication mechanism for human users interacting with Padhaku Portal and Padhaku Juniors. JWTs are issued at login and carried on subsequent requests, allowing stateless verification at the Worker edge.

**Applicable actors:** `student`, `teacher`, `product_admin`, `super_admin`, `parent`

**Token variants:**

| Token Type | Lifetime | Purpose |
|---|---|---|
| Access Token | 15 minutes | Authorises individual API requests |
| Refresh Token | 7 days | Issues a new access token without re-login |

### 2. API Key Authentication (Service-to-Service)

API Keys are issued to non-human principals: Hermes agents, background cron workers, CLI scripts, and other internal services. Keys are scoped to a specific set of operations and an environment (development / staging / production).

**Applicable actors:** `agent_service`, scheduled workers, CLI tools, integration pipelines

See [api-keys.md](./api-keys.md) for the complete API Key specification.

---

## JWT Authentication Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Client as Client Application
    participant Worker as Cloudflare Worker (Hono)
    participant KV as Cloudflare KV
    participant D1 as Cloudflare D1

    User->>Client: Submit credentials (email + password)
    Client->>Worker: POST /auth/login
    Worker->>D1: Fetch user record by email
    D1-->>Worker: User record (hashed password, role, product_id)
    Worker->>Worker: Verify password hash (bcrypt/argon2)
    alt Credentials valid
        Worker->>Worker: Sign Access Token (RS256, 15 min)
        Worker->>Worker: Sign Refresh Token (RS256, 7 days)
        Worker->>KV: Store refresh token hash (jti → expiry)
        Worker-->>Client: 200 OK · { access_token, refresh_token }
    else Credentials invalid
        Worker-->>Client: 401 Unauthorized
        Worker->>KV: Increment failed-login counter (ip_address)
    end

    Note over Client,Worker: Subsequent authenticated requests

    Client->>Worker: GET /api/resource · Authorization: Bearer <access_token>
    Worker->>Worker: Verify JWT signature (public key)
    Worker->>Worker: Validate claims (exp, iss, aud, nbf)
    Worker->>KV: Check jti blocklist (revocation check)
    alt Token valid and not revoked
        Worker->>Worker: Attach principal context (role, product_id)
        Worker-->>Client: 200 OK · Resource payload
    else Token invalid or revoked
        Worker-->>Client: 401 Unauthorized
    end
```

---

## Token Structure

### Header

```json
{
  "alg": "RS256",
  "typ": "JWT"
}
```

**Algorithm rationale:** RS256 (RSA Signature with SHA-256) is preferred over HS256. With RS256, the private key (used for signing) never leaves the server, while the public key can be freely distributed for verification. This enables future edge-node verification without secret sharing.

### Payload (Claims)

```json
{
  "sub":        "usr_01J9XKZ4M3TQWRVPN7GY8BCDE",
  "iss":        "padhaku-core",
  "aud":        "portal",
  "exp":        1720000000,
  "iat":        1719999100,
  "nbf":        1719999100,
  "jti":        "jti_01J9XKZ4M3YRANDOM64CHARS",
  "role":       "teacher",
  "product_id": "prod_portal_v1"
}
```

| Claim | Type | Description |
|---|---|---|
| `sub` | string | Canonical user ID (opaque, non-guessable) |
| `iss` | string | Token issuer — always `padhaku-core` |
| `aud` | string | Intended audience — `portal`, `juniors`, or `mobile` |
| `exp` | number | Expiry timestamp (Unix epoch) |
| `iat` | number | Issued-at timestamp (Unix epoch) |
| `nbf` | number | Not-before timestamp — prevents premature use |
| `jti` | string | Unique JWT identifier — used for revocation tracking |
| `role` | string | User role for RBAC decisions |
| `product_id` | string | Product scope for cross-product isolation |

> **Security constraint:** No sensitive personal data (name, email, date-of-birth) is included in the JWT payload. The payload is Base64-encoded, not encrypted, and is readable by anyone who intercepts the token.

### Signature

The signature is computed using the RS256 algorithm over `base64url(header) + "." + base64url(payload)` with the server-held RSA private key. Verification uses the corresponding public key.

---

## Token Lifetime Policy

| Token | Lifetime | Rationale |
|---|---|---|
| Access Token | 15 minutes | Minimises the window of opportunity if a token is stolen |
| Refresh Token | 7 days | Balances user session continuity with security hygiene |
| Refresh Token (sensitive roles) | 24 hours | `super_admin` and `product_admin` sessions are shorter-lived |

Access tokens are **not** refreshable by the client directly — only the Refresh Token endpoint (`POST /auth/refresh`) may issue a new access token. Refresh token rotation is enforced: each use of a refresh token invalidates it and issues a new one.

---

## Token Storage Recommendations

Token storage is a client-side concern; however, the platform's recommended guidance is as follows:

| Storage | XSS Risk | CSRF Risk | Recommendation |
|---|---|---|---|
| `httpOnly` cookie | Low (JS cannot read) | Moderate (mitigated by SameSite=Strict) | **Preferred for web clients** |
| `localStorage` | High (JS readable) | None | Not recommended |
| `sessionStorage` | High (JS readable) | None | Not recommended |
| In-memory (JS variable) | Low (tab-scoped) | None | Acceptable for SPAs with short sessions |

**Platform recommendation:** Access tokens should be stored in `httpOnly`, `Secure`, `SameSite=Strict` cookies when issued to web clients. The cookie must not be accessible from JavaScript. Refresh tokens, if stored client-side, must follow the same policy.

---

## JWT Verification in Cloudflare Workers

Cloudflare Workers support the Web Crypto API (`crypto.subtle`), which provides native RS256 verification without external libraries. The verification middleware performs the following steps:

1. Extract the `Authorization` header or cookie value.
2. Split the JWT into its three Base64url-encoded segments.
3. Import the RSA public key via `crypto.subtle.importKey`.
4. Verify the signature via `crypto.subtle.verify`.
5. Decode and validate all standard claims (`exp`, `iss`, `aud`, `nbf`).
6. Query the KV JTI blocklist to confirm the token has not been revoked.
7. Attach the decoded principal context to `c.set('principal', ...)` in Hono's context for downstream use.

The public key is stored as a Cloudflare Secret and loaded from the Worker environment at startup — it is not fetched at runtime per request.

---

## Session Invalidation

Session invalidation is achieved by adding the token's `jti` claim to a KV-backed blocklist:

| Trigger | Action |
|---|---|
| User logs out | `jti` added to KV blocklist with TTL equal to remaining token lifetime |
| Admin forces sign-out | All active `jti` values for the user added to blocklist |
| Password change | All active `jti` values invalidated |
| Role change | All active `jti` values invalidated; user must re-authenticate |
| Token compromise suspected | Immediate `jti` blocklist insertion; security event logged |

KV blocklist entries expire automatically when the token's natural expiry passes — no manual cleanup is required.

---

## Multi-Product Authentication

A single JWT issued by Padhaku-Core is valid across all first-party products (Portal, Juniors) provided the `aud` and `product_id` claims match the target product. The `product_id` claim constrains which product's resources the bearer may access:

```
aud: "portal"       → Access granted to Portal endpoints only
aud: "juniors"      → Access granted to Juniors endpoints only
aud: ["portal","juniors"]  → Cross-product access (admin roles only)
```

A user authenticated in Portal cannot access Juniors-protected resources unless explicitly granted cross-product access by a `super_admin`. This isolation is enforced at the Hono middleware layer before any route handler executes.

---

## Related Documents

- [authorization.md](./authorization.md) — Permission enforcement and access control
- [rbac.md](./rbac.md) — Role definitions and permission matrix
- [jwt.md](./jwt.md) — Detailed JWT implementation specification
- [api-keys.md](./api-keys.md) — API Key management for service accounts
- [audit-security.md](./audit-security.md) — Authentication event logging

---

## References

- [RFC 7519 — JSON Web Token (JWT)](https://datatracker.ietf.org/doc/html/rfc7519)
- [RFC 7517 — JSON Web Key (JWK)](https://datatracker.ietf.org/doc/html/rfc7517)
- [Cloudflare Workers Web Crypto API](https://developers.cloudflare.com/workers/runtime-apis/web-crypto/)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
