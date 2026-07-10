# Security Architecture Overview — Padhaku-Core

This document serves as the master security blueprint for **Padhaku-Core**, outlining our core security philosophy, compliance standards, and platform security layers.

---

## 1. Security Philosophy

Padhaku-Core operates on a **Defense-in-Depth** and **Zero-Trust** model.
- **Defense-in-Depth**: Security controls are applied at multiple layers — DNS, WAF, routing middleware, authentication checks, role validations, and database execution contexts. A failure in one layer must not compromise the entire ecosystem.
- **Zero-Trust**: No internal request or autonomous agent is trusted implicitly. Every request must authenticate, carry valid scopes, and undergo verification.

---

## 2. Platform Security Layers

```
Incoming Request
       │
       ▼
 ┌──────────┐
 │ DNS/WAF  │ ──> Cloudflare WAF, IP Rate Limiting
 └──────────┘
       │
       ▼
 ┌──────────┐
 │ Routing  │ ──> Hono Middleware (JWT / API Key verification)
 └──────────┘
       │
       ▼
 ┌──────────┐
 │  Authz   │ ──> RBAC permission check (student, teacher, agent)
 └──────────┘
       │
       ▼
 ┌──────────┐
 │ Database │ ──> SQL injection protection, isolated queries
 └──────────┘
```

For detailed specifications of each security component, see the sub-documents below:

- [Authentication Strategy](file:///a:/GitHub/Padhaku-Core/docs/security/authentication.md): Flow details for JWT (JSON Web Tokens) and API keys.
- [Authorization Strategy](file:///a:/GitHub/Padhaku-Core/docs/security/authorization.md): Resource-level controls and route checking.
- [Role-Based Access Control (RBAC)](file:///a:/GitHub/Padhaku-Core/docs/security/rbac.md): Role hierarchy and operations permission mapping.
- [JWT Validation Guide](file:///a:/GitHub/Padhaku-Core/docs/security/jwt.md): Cryptographic signature verification, key distributions, and token lifecycle parameters.
- [API Key Management](file:///a:/GitHub/Padhaku-Core/docs/security/api-keys.md): Key generation, hash verification, and key rotation policies.
- [Secret Management Policy](file:///a:/GitHub/Padhaku-Core/docs/security/secret-management.md): Secure usage of Cloudflare Secrets, development variables, and scanning rules.
- [Rate Limiting Design](file:///a:/GitHub/Padhaku-Core/docs/security/rate-limiting.md): IP and role-scoped request throttling using KV stores.
- [Security Audit Logging](file:///a:/GitHub/Padhaku-Core/docs/security/audit-security.md): Immutably capturing and alerting on access/permission events.

---

## 3. Compliance and Data Privacy

Padhaku-Core processes educational data for students across primary, secondary, and higher-education institutes, requiring strict adherence to privacy legislation:

### COPPA (Children's Online Privacy Protection Act)
For K-12 students using **Padhaku Juniors**:
- Parental consent is required before user account creation.
- Plaintext PII (Names, email addresses, contact details) is stripped or hashed when logs or educational content items are stored.

### DPDP Act India (Digital Personal Data Protection Act)
For users in Indian educational institutes:
- **Consent Managers**: Data processing activities require clear user consent.
- **Data Erasure**: Users can request deletion of their learning progress, profiles, and associated records.
- **Localization**: Relational metadata databases reside in designated Cloudflare regions within India to comply with local regulations.

---

## 4. Incident Response Overview

In the event of a security breach or compromised secret key:
1. **Revocation**: Rotate the compromised secret immediately using Wrangler CLI commands (`wrangler secret put <SECRET_NAME>`).
2. **Session Invalidation**: Clear the active session store or append the token identifiers to the JTI blocklist in KV.
3. **Audit**: Extract security logs matching the compromise window to evaluate affected records.
4. **Notification**: Report vulnerabilities and breaches within 48 hours to the Security Committee and affected users according to regulatory timelines.
