# Authentication & Authorization Architecture — Padhaku-Core

This document details the architecture, security models, token lifecycles, and Role-Based Access Control (RBAC) mechanisms powering **Padhaku-Core**.

---

## 1. Overview

The Authentication & Authorization system provides centralized, edge-native identity verification across the Padhaku ecosystem (Student Portal, Admin Dashboard, Juniors, Competitive Prep). Built for **Cloudflare Workers** using the **Hono** framework, it utilizes Web Crypto API primitives for high-performance, zero-egress cryptographic operations.

```
                          ┌───────────────────────────┐
                          │    Client Request Header  │
                          │ Authorization: Bearer ... │
                          └─────────────┬─────────────┘
                                        │
                                        ▼
                         ┌─────────────────────────────┐
                         │  Authentication Middleware  │
                         └──────────────┬──────────────┘
                                        │
                         ┌──────────────┴──────────────┐
                         ▼                             ▼
                 [JWT Access Token]             [API Key (pk_live_)]
                         │                             │
                         ▼                             ▼
                Web Crypto Verification      SHA-256 Key Hash Lookup
                         │                             │
                         └──────────────┬──────────────┘
                                        │
                                        ▼
                         ┌─────────────────────────────┐
                         │   Inject Principal Context  │
                         │ (userId, roles, permissions)│
                         └──────────────┬──────────────┘
                                        │
                         ┌──────────────┴──────────────┐
                         ▼                             ▼
                 requireRole Guard           requirePermission Guard
```

---

## 2. Security Protocols

### Password Hashing (PBKDF2-HMAC-SHA256)
- **Engine**: Native `crypto.subtle` Web Crypto API.
- **Salt**: 16 bytes (128 bits) cryptographically secure random salt generated per user via `crypto.getRandomValues()`.
- **Iterations**: 100,000 rounds of PBKDF2-HMAC-SHA256.
- **Storage Format**: `pbkdf2$sha256$100000$<salt_hex>$<hash_hex>` stored in `users.password_hash`.
- **Timing Attacks**: Constant-time bitwise byte comparisons prevent side-channel timing attacks.

### JWT Token Engine
- **Engine**: Web Crypto native `hono/jwt` engine using HS256 HMAC signatures.
- **Access Token**:
  - Expiration: **15 minutes**.
  - Payload: `sub` (userId), `email`, `roles`, `permissions`, `sessionId`, `type: 'access'`, `exp`, `iat`.
- **Refresh Token**:
  - Expiration: **30 days**.
  - Payload: `sub`, `sessionId`, `type: 'refresh'`, `exp`, `iat`.

### API Keys Engine
- **Prefix**: `pk_live_<32_random_hex_chars>`.
- **Storage**: Unhashed raw keys are **never** stored. The key is hashed using SHA-256 (`crypto.subtle.digest`) and stored as `key_hash` in Cloudflare D1.

---

## 3. Session & Token Lifecycles

1. **User Registration (`POST /v1/auth/register`)**:
   - Accepts `email`, `password`, `fullName`.
   - Hashes password using PBKDF2.
   - Creates `users` record and assigns default `student` role.

2. **User Login (`POST /v1/auth/login`)**:
   - Verifies email and PBKDF2 password match.
   - Creates a new active session record in `sessions` table capturing client IP, User-Agent, and device type.
   - Signs JWT Access & Refresh Tokens.
   - Computes SHA-256 hash of refresh token and updates `sessions.refresh_token_hash`.

3. **Token Rotation (`POST /v1/auth/refresh`)**:
   - Decodes refresh token, calculates SHA-256 hash, and verifies against active non-revoked session (`is_revoked = 0`).
   - Updates `sessions.last_active_at`.
   - Re-issues fresh Access and Refresh tokens.

4. **Multi-Device Session Revocation (`DELETE /v1/auth/sessions/:id`)**:
   - Allows users to view all active sessions across devices (`GET /v1/auth/sessions`) and explicitly revoke any individual session (`is_revoked = 1`).

---

## 4. Role-Based Access Control (RBAC)

RBAC controls access through two declarative Hono middleware guards:

### Role Guard (`requireRole`)
- **Usage**: `auth.get('/admin', authGuard, requireRole('admin'), controller.adminArea)`
- Verifies that `c.get('principal').roles` contains at least one of the specified allowed roles.
- Returns `403 Forbidden` if missing.

### Permission Guard (`requirePermission`)
- **Usage**: `auth.post('/quiz', authGuard, requirePermission('quiz:read', 'quiz:write'), controller.createQuiz)`
- Verifies that `c.get('principal').permissions` contains **all** required granular permission scopes.
- Returns `403 Forbidden` if missing.

---

## 5. API Endpoint Reference

| Method | Endpoint | Auth Required | Request Body | Description |
|---|---|---|---|---|
| `POST` | `/v1/auth/register` | No | `{ email, password, fullName }` | Creates new account |
| `POST` | `/v1/auth/login` | No | `{ email, password }` | Authenticates & returns JWT tokens |
| `POST` | `/v1/auth/refresh` | No | `{ refreshToken }` | Rotates access token |
| `POST` | `/v1/auth/logout` | Bearer JWT | — | Revokes current session |
| `GET` | `/v1/auth/me` | Bearer JWT / API Key | — | Fetches user profile & permissions |
| `GET` | `/v1/auth/sessions` | Bearer JWT | — | Lists active multi-device sessions |
| `DELETE` | `/v1/auth/sessions/:id` | Bearer JWT | — | Revokes specific device session |
| `POST` | `/v1/auth/api-key` | Bearer JWT | `{ keyName, scopes?, expiresInDays? }` | Generates new API key |
| `DELETE` | `/v1/auth/api-key/:id` | Bearer JWT | — | Deactivates API key |
