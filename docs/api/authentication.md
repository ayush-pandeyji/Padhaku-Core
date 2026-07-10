# API Authentication Specifications

This document defines the credentials verification rules, JSON Web Token (JWT) signatures, API Key schemas, and security standards for Padhaku-Core API endpoints.

---

## 1. Overview
Authentication guarantees that clients calling our API are identified and verified. We use JWTs for user sessions and API Keys for automation tools and backend AI agents.

## 2. Purpose
To establish clear cryptographic standards, token formats, validation gates, and session rules across all client applications.

## 3. Scope
Applies to all HTTP requests entering Padhaku-Core Workers.

---

## 4. Authentication Architecture

### 4.1 JWT (JSON Web Token) Structure
All user requests (Portal and Juniors apps) must include an Authorization header with a signed RS256 JWT.

*   **Signature Algorithm**: `RS256` (Private key kept in Cloudflare Secrets, public key fetched from JWKS endpoints).
*   **Token Payload (Claims)**:
```json
{
  "iss": "https://auth.padhaku.com",
  "sub": "usr_01HGP281W4",
  "aud": "padhaku-api",
  "exp": 1783684800,
  "iat": 1783648800,
  "platform": "padhaku-portal",
  "roles": ["STUDENT"]
}
```

### 4.2 API Keys Strategy
Admin tasks, automation scripts, and background AI agents bypass JWT verification by using cryptographic API Keys.
*   **Header**: `X-API-Key: pk_live_38d98d281a...`
*   **Security Bounds**: API Keys are hashed (SHA-256) and checked against Cloudflare D1 tables at the edge. They are restricted to specific operations scopes.

---

## 5. Security & Session Guidelines

### Session Lifetime
*   **Access Token (JWT)**: Expires in **1 hour** (`exp`).
*   **Refresh Token**: Saved as a secure, `HttpOnly`, `SameSite=Strict` cookie expiring in **30 days**.

### Security Recommendations
1.  **Strict Token Checks**: Reject tokens that are missing any required payload claims.
2.  **Origin Checks**: Verify client IP addresses and user-agent strings against active session logs cached on KV.
3.  **Automatic Key Rotation**: System API keys must be rotated every **90 days**.

---

## 6. Examples

### Typical Authorization Headers
*   **JWT Header**:
    ```
    Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
    ```
*   **API Key Header**:
    ```
    X-API-Key: pk_prod_7c9d9218ab28
    ```

---

## 7. Future Improvements
*   **OAuth2 / OpenID Connect (OIDC)**: Add third-party sign-in buttons (Google Classroom, Microsoft Education) to Juniors and Portal apps.
*   **Biometric Session Pinning**: Store device signatures in JWTs to prevent session hijacking.

---

## 8. Related Documents
*   [docs/api/authorization.md](file:///a:/GitHub/Padhaku-Core/docs/api/authorization.md): RBAC authorization mappings.
*   [docs/api/architecture.md](file:///a:/GitHub/Padhaku-Core/docs/api/architecture.md): Cloudflare worker settings.
