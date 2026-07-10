# JWT Implementation Specification

> **Security Blueprint** · Padhaku-Core Platform

![Status](https://img.shields.io/badge/status-active-brightgreen) ![Algorithm](https://img.shields.io/badge/algorithm-RS256-blue) ![Standard](https://img.shields.io/badge/standard-RFC%207519-lightgrey)

---

## Overview

This document is the authoritative technical specification for JSON Web Token (JWT) implementation in Padhaku-Core. It covers the signing algorithm, key management policy, claims standard, validation checklist, refresh token rotation, and revocation mechanisms.

All JWT operations execute within Cloudflare Workers using the native Web Crypto API (`crypto.subtle`). No third-party JWT library is required for verification.

---

## Signing Algorithm: RS256

Padhaku-Core uses **RS256** (RSA Signature with SHA-256), an asymmetric signing algorithm, for all JWTs.

### Why RS256 over HS256

| Property | HS256 (Symmetric) | RS256 (Asymmetric) |
|---|---|---|
| Key type | Single shared secret | Private key (sign) + Public key (verify) |
| Key distribution | Secret must be shared with every verifier | Public key can be distributed freely |
| Key compromise impact | Any party with the secret can forge tokens | Private key compromise only (public key is safe) |
| Edge verification | Requires secret distribution to edge nodes | Public key can be loaded safely at edge |
| Auditability | Harder to attribute token issuance | Private key is held in one place; issuance is attributable |

**RS256 is non-negotiable for Padhaku-Core.** HS256 is explicitly prohibited.

### Key Specifications

| Parameter | Value |
|---|---|
| Algorithm | `RS256` |
| Key type | RSA |
| Key size | 2048-bit minimum; 4096-bit preferred |
| Public exponent | 65537 (standard) |
| Private key storage | Cloudflare Secret (`JWT_PRIVATE_KEY`) |
| Public key storage | Cloudflare Secret (`JWT_PUBLIC_KEY`) |

---

## Key Management

### Private Key (Signing)

The RSA private key is the most sensitive secret in the platform. It is the only key capable of issuing valid JWTs.

- Stored as a Cloudflare Secret (`wrangler secret put JWT_PRIVATE_KEY`).
- Never written to source code, `.env` files, logs, or error messages.
- Accessible only to the authentication Worker; not available to other Workers.
- Rotated on a 6-month schedule or immediately upon suspected compromise.
- Previous private key must be retained for a grace period of 15 minutes post-rotation (to allow in-flight tokens to complete validation before the key changes).

### Public Key (Verification)

The RSA public key is used for signature verification and may be distributed to any Cloudflare Worker that needs to validate JWTs.

- Stored as a Cloudflare Secret (`JWT_PUBLIC_KEY`) on all verifying Workers.
- Can be published as a JWKS endpoint (`/.well-known/jwks.json`) for third-party integrators if required in the future.
- Rotated synchronously with the private key.

### Key Rotation Procedure

```mermaid
sequenceDiagram
    participant Eng as Platform Engineer
    participant CF as Cloudflare (Secrets)
    participant Auth as Auth Worker
    participant Verifiers as All Other Workers

    Eng->>Eng: Generate new RSA key pair (4096-bit)
    Eng->>CF: wrangler secret put JWT_PRIVATE_KEY (new)
    Eng->>CF: wrangler secret put JWT_PUBLIC_KEY (new)
    Note over Auth,Verifiers: 15-minute grace period (old tokens still valid)
    Eng->>Auth: Deploy Auth Worker (picks up new private key)
    Eng->>Verifiers: Deploy all Workers (picks up new public key)
    Note over CF: Old key pair securely deleted
    Eng->>Eng: Log rotation event to security audit
```

---

## Claims Standard

All JWTs issued by Padhaku-Core must contain the following claims:

### Required Claims

| Claim | Type | Value | Description |
|---|---|---|---|
| `sub` | string | User ID | Subject — canonical, opaque user identifier |
| `iss` | string | `"padhaku-core"` | Issuer — always this exact string |
| `aud` | string or array | `"portal"` / `"juniors"` / `"mobile"` | Intended audience |
| `exp` | number | Unix timestamp | Expiry — 15 minutes from `iat` for access tokens |
| `iat` | number | Unix timestamp | Issued-at timestamp |
| `nbf` | number | Unix timestamp | Not-before — equal to `iat`; prevents clock-skew abuse |
| `jti` | string | Unique ID | JWT ID — used for blocklist-based revocation |
| `role` | string | Role name | User's assigned role (see [rbac.md](./rbac.md)) |
| `product_id` | string | Product identifier | Product scope for authorization decisions |

### Prohibited Claims

The following claim types must **never** appear in a JWT payload:

| Prohibited | Reason |
|---|---|
| `email` | Personally identifiable information; payload is not encrypted |
| `name` | PII exposure risk |
| `date_of_birth` | Sensitive; triggers COPPA/DPDP protections |
| `password_hash` | Catastrophic exposure if token is logged or intercepted |
| `phone_number` | PII exposure risk |

### Example Access Token Payload

```json
{
  "sub":        "usr_01J9XKZ4M3TQWRVPN7GY8BCDE",
  "iss":        "padhaku-core",
  "aud":        "portal",
  "exp":        1720000900,
  "iat":        1720000000,
  "nbf":        1720000000,
  "jti":        "jti_01J9XKZ4M3YRANDOM64CHARS01",
  "role":       "teacher",
  "product_id": "prod_portal_v1"
}
```

### Example Refresh Token Payload

```json
{
  "sub":        "usr_01J9XKZ4M3TQWRVPN7GY8BCDE",
  "iss":        "padhaku-core",
  "aud":        "padhaku-core-refresh",
  "exp":        1720604800,
  "iat":        1720000000,
  "nbf":        1720000000,
  "jti":        "jti_01J9REFRESH4M3YRANDOM64CH",
  "role":       "teacher",
  "product_id": "prod_portal_v1",
  "token_type": "refresh"
}
```

Refresh tokens use a dedicated audience (`padhaku-core-refresh`) to prevent them from being used as access tokens. Any attempt to present a refresh token to a non-refresh endpoint must be rejected.

---

## JWT Validation Checklist

Every JWT received by a Cloudflare Worker must be validated against the following checklist in order. A failure at any step results in a `401 Unauthorized` response with no further processing.

| Step | Check | Failure Response |
|---|---|---|
| 1 | Token is syntactically valid (3 Base64url segments separated by `.`) | `401` — malformed token |
| 2 | Header `alg` claim equals `RS256` | `401` — algorithm mismatch |
| 3 | Header `typ` claim equals `JWT` | `401` — type mismatch |
| 4 | Signature is valid against the known public key | `401` — invalid signature |
| 5 | `exp` is in the future (with ≤ 30-second clock-skew tolerance) | `401` — token expired |
| 6 | `iat` is in the past | `401` — token used before issuance |
| 7 | `nbf` is in the past (with ≤ 30-second clock-skew tolerance) | `401` — token not yet valid |
| 8 | `iss` equals `"padhaku-core"` | `401` — wrong issuer |
| 9 | `aud` matches the target product or service | `401` — wrong audience |
| 10 | `jti` is not present in the KV revocation blocklist | `401` — token revoked |
| 11 | `role` is a known, valid role | `401` — unknown role |
| 12 | `product_id` is a known, valid product | `401` — unknown product |

Steps 1–9 are performed using `crypto.subtle` and in-memory data only. Step 10 requires a KV lookup (O(1) operation). Steps 11–12 validate against an in-memory allowlist of valid roles and product IDs loaded from environment configuration.

---

## Refresh Token Rotation

Padhaku-Core enforces **refresh token rotation** — each use of a refresh token invalidates the old token and issues a new one. This limits the window of opportunity for refresh token theft.

```mermaid
sequenceDiagram
    actor Client
    participant Worker as Auth Worker
    participant KV as Cloudflare KV

    Client->>Worker: POST /auth/refresh · { refresh_token: <old_token> }
    Worker->>Worker: Validate old refresh token (all checks)
    Worker->>KV: Check old token jti is not in blocklist
    alt Token valid
        Worker->>KV: Add old token jti to blocklist (TTL = remaining lifetime)
        Worker->>Worker: Issue new access token (15 min)
        Worker->>Worker: Issue new refresh token (7 days)
        Worker->>KV: Register new refresh token jti
        Worker-->>Client: 200 OK · { access_token, refresh_token }
    else Token invalid or revoked
        Worker->>KV: Add old token jti to blocklist (if not already there)
        Worker-->>Client: 401 Unauthorized
        Note over Worker: Potential token reuse attack — log security event
    end
```

### Refresh Token Reuse Detection

If a refresh token that has already been invalidated (via rotation) is presented again, this is a strong signal of token theft. The system responds by:

1. Immediately revoking all active sessions for the associated user.
2. Logging a high-severity security event.
3. Sending an alert to the security monitoring pipeline.
4. Requiring the user to re-authenticate with full credentials.

---

## JTI Blocklist (Revocation via KV)

JWT revocation is implemented using Cloudflare KV as a blocklist store.

### Key Format

```
blocklist:{jti}   → "1" (presence indicates revocation)
```

### TTL Policy

KV entries are created with a TTL equal to the token's remaining lifetime (`exp - now`). When the token would naturally expire, the KV entry also expires — no manual cleanup is required.

### Blocklist Operations

| Operation | Trigger | KV Action |
|---|---|---|
| Logout | User calls `POST /auth/logout` | `KV.put(jti, "1", { expirationTtl: remaining_seconds })` |
| Force sign-out | Admin triggers via management API | `KV.put(jti, "1", ...)` for each active jti |
| Password change | User changes password | All user's active jtis added to blocklist |
| Token reuse detected | Refresh token presented after rotation | All user's active jtis added to blocklist |
| Emergency revocation | Security incident | Bulk jti insertion; optionally block via user_id prefix |

### KV Namespace

The JTI blocklist uses a dedicated KV namespace (`JWT_BLOCKLIST`) separate from other application KV namespaces. This separation ensures that blocklist operations do not contend with application KV reads/writes and simplifies access control.

---

## Security Considerations

### Short Expiry as Defence-in-Depth

Access tokens expire after 15 minutes. Even if an attacker intercepts a valid access token, their window of exploitation is severely limited. Long-lived access tokens are explicitly prohibited regardless of product requirements — refresh tokens handle session continuity.

### No Sensitive Data in Payload

The JWT payload is Base64url-encoded, not encrypted. It is trivially readable by anyone who possesses the token. Never include PII, passwords, or secrets in JWT claims.

### Algorithm Confusion Attacks

Accepting the `alg` claim from the token header (rather than enforcing the expected algorithm server-side) is a known vulnerability. Padhaku-Core's validation middleware explicitly enforces `alg === "RS256"` from a server-side configuration, not from the token header value.

### Token Logging

JWTs must never be logged in their entirety. If a token must be referenced in a log (e.g., for audit purposes), log only the `jti` claim. Full token strings must be redacted from all log outputs and error messages.

---

## Related Documents

- [authentication.md](./authentication.md) — JWT authentication flow and token lifetime policy
- [authorization.md](./authorization.md) — How JWT claims drive authorization decisions
- [rbac.md](./rbac.md) — Role values used in the `role` claim
- [secret-management.md](./secret-management.md) — Private key storage and rotation
- [audit-security.md](./audit-security.md) — JWT event logging

---

## References

- [RFC 7519 — JSON Web Token (JWT)](https://datatracker.ietf.org/doc/html/rfc7519)
- [RFC 7515 — JSON Web Signature (JWS)](https://datatracker.ietf.org/doc/html/rfc7515)
- [RFC 8725 — JWT Best Current Practices](https://datatracker.ietf.org/doc/html/rfc8725)
- [Cloudflare Workers Web Crypto API](https://developers.cloudflare.com/workers/runtime-apis/web-crypto/)
- [OWASP JWT Security Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html)
