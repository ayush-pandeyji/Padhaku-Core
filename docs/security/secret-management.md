# Secret Management Policy

> **Security Blueprint** · Padhaku-Core Platform

![Status](https://img.shields.io/badge/status-active-brightgreen) ![Layer](https://img.shields.io/badge/layer-infrastructure-grey) ![Storage](https://img.shields.io/badge/storage-Cloudflare%20Secrets-orange)

---

## Overview

A secret is any credential, key, or sensitive configuration value that, if exposed, could compromise the confidentiality, integrity, or availability of the Padhaku-Core platform or its users' data. This policy defines what constitutes a secret, where secrets may be stored, how they are rotated, and how the platform responds when a secret is compromised.

Adherence to this policy is **mandatory** for all contributors. A pull request introducing a secret violation will not be merged.

---

## What Constitutes a Secret

| Category | Examples |
|---|---|
| Authentication signing keys | JWT RSA private key (`JWT_PRIVATE_KEY`) |
| API Keys — internal | Padhaku service API keys (`padhaku-sk-prd-...`) |
| API Keys — external | Gemini AI API key, Hermes agent credentials |
| Database credentials | D1 access tokens (if applicable beyond Workers binding) |
| Encryption keys | Symmetric keys used for data-at-rest encryption |
| Webhook secrets | Shared secrets for verifying inbound webhook payloads |
| OAuth credentials | Client ID and client secret for OAuth 2.0 integrations |
| Infrastructure tokens | Cloudflare API tokens for CI/CD deployments |

The above list is non-exhaustive. When in doubt, treat any value that grants access to a system or decrypts data as a secret.

---

## Approved Secret Storage

### Production and Staging: Cloudflare Secrets

All production and staging secrets must be stored as **Cloudflare Secrets** using the Wrangler CLI:

```bash
wrangler secret put SECRET_NAME
```

Cloudflare Secrets are:
- Encrypted at rest and in transit by Cloudflare.
- Available to Workers as environment variables at runtime.
- Never exposed in Cloudflare dashboard responses or API payloads.
- Scoped per Worker — a secret for Worker A is not accessible to Worker B.

Secrets are accessed in Worker code via the environment bindings object and are never logged or serialised.

### Local Development: `.dev.vars`

For local development using `wrangler dev`, secrets are stored in a `.dev.vars` file in the project root:

```ini
JWT_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n..."
GEMINI_API_KEY="AIza..."
```

**Critical rules for `.dev.vars`:**
- `.dev.vars` is listed in `.gitignore` and must never be committed to version control.
- `.dev.vars` must contain development-only credentials, never production credentials.
- `.dev.vars` must not be shared via email, Slack, or any unencrypted channel.
- A `.dev.vars.example` file with placeholder values (never real values) may be committed to guide new contributors.

---

## Where Secrets Must Never Appear

The following locations are explicitly prohibited for secret storage:

| Prohibited Location | Risk |
|---|---|
| Source code (hardcoded strings) | Permanent exposure in version history |
| `.env` files committed to git | Exposed via repository access |
| Comments in source code | Often overlooked during code review |
| Log output (console.log, error messages) | Exposed in log aggregation systems |
| Error responses to clients | Exposed to any user who triggers an error |
| CI/CD build logs | Logs may be retained for months; wide access |
| GitHub Actions environment variables (unmasked) | Leaked in workflow run logs |
| Slack / email / messaging tools | No access control; may be indexed |
| Documentation or wikis | Often publicly accessible |
| Test fixture files | May be committed with test data |

---

## Secret Inventory and Ownership

A secret inventory is maintained as a living document by the platform engineering team. For each secret in production, the inventory records:

| Field | Description |
|---|---|
| Secret name | The environment variable name (e.g., `JWT_PRIVATE_KEY`) |
| Type | Category of secret (signing key / API key / credential / etc.) |
| Owner | Team member responsible for rotation and incident response |
| Last rotated | Date of most recent rotation |
| Next rotation due | Date of mandatory next rotation |
| Cloudflare Worker(s) | Which Workers have access to this secret |
| Revocation procedure | How to revoke immediately if compromised |

The inventory must be reviewed at least monthly and updated within 24 hours of any rotation or revocation event.

---

## Secret Rotation Schedule

All secrets have mandatory maximum lifetimes. Rotation must be completed before the deadline — never after.

| Secret Type | Maximum Lifetime | Rotation Trigger |
|---|---|---|
| JWT RSA private key | 6 months | Scheduled or on suspected compromise |
| Padhaku API Keys (production) | 90 days | Scheduled or on compromise / offboarding |
| Gemini AI API key | 90 days | Scheduled per external provider policy |
| Cloudflare API token (CI/CD) | 90 days | Scheduled |
| OAuth client secret | 12 months | Scheduled or on compromise |
| Webhook shared secret | 180 days | Scheduled |
| Encryption keys (data-at-rest) | 12 months | Scheduled with key re-wrap procedure |

Rotation reminders are generated automatically by the secret inventory audit process. The responsible owner receives a reminder 14 days before the rotation deadline.

---

## Secret Scanning in CI

All pull requests and commits are automatically scanned for secrets using a secret-scanning tool integrated into the CI pipeline. The scanner checks for:

- Known key patterns (JWT keys, API key prefixes, RSA private key headers)
- Padhaku-specific key format (`padhaku-sk-{env}-...`)
- Generic high-entropy strings that may be credentials
- Common secret variable names (`API_KEY`, `SECRET`, `PASSWORD`, `TOKEN`) assigned to non-placeholder values

### Recommended Tooling

| Tool | Purpose |
|---|---|
| [detect-secrets](https://github.com/Yelp/detect-secrets) | Pre-commit and CI scanning |
| [truffleHog](https://github.com/trufflesecurity/trufflehog) | Git history scanning for historical leaks |
| [gitleaks](https://github.com/gitleaks/gitleaks) | Pattern-based secret detection in CI |

A CI check failure due to secret detection is a **hard block** — the pull request cannot be merged until the secret is removed from the branch history (via `git rebase` or BFG Repo Cleaner) and the exposed secret is rotated.

---

## Compromised Secret Response Plan

If a secret is confirmed or suspected to be compromised, the following response plan must be initiated immediately:

### Phase 1: Containment (< 15 minutes)

1. **Revoke the compromised secret immediately.** For Cloudflare Secrets, delete and re-issue via `wrangler secret delete` followed by `wrangler secret put`. For API Keys, add to the KV blocklist and set `revoked = 1` in D1.
2. **Assess which systems the secret grants access to.** Enumerate all Workers, services, and data stores accessible via the compromised credential.
3. **Notify the platform engineering lead** regardless of time of day.

### Phase 2: Impact Assessment (< 2 hours)

1. Query audit logs for all actions performed using the compromised credential from `(last_known_rotation_date)` to `(now)`.
2. Identify any data accessed, modified, or exfiltrated.
3. Determine whether the compromise affected user data (triggers notification obligations under DPDP Act / COPPA).

### Phase 3: Remediation (< 24 hours)

1. Issue a replacement secret and deploy to all affected Workers.
2. If user data was exposed, initiate the data breach response protocol (documented separately).
3. Remove the compromised secret from all systems (including git history if it was committed).
4. Verify normal service operation with the replacement secret.

### Phase 4: Post-Incident Review (within 72 hours)

1. Conduct a root-cause analysis: how was the secret compromised?
2. Update security controls to prevent recurrence.
3. Document the incident and review findings with the platform engineering team.
4. Update the secret inventory with the new rotation date.

---

## Developer Guidelines

The following practices are mandatory for all contributors:

- ✅ **Do** use `wrangler secret put` for all production secrets
- ✅ **Do** use `.dev.vars` (gitignored) for local development credentials
- ✅ **Do** use `.dev.vars.example` with placeholder values to document required secrets
- ✅ **Do** report a suspected secret exposure to the platform lead immediately
- ❌ **Do not** hardcode secrets in any file, even temporarily
- ❌ **Do not** use production credentials in local development
- ❌ **Do not** commit `.dev.vars` or any file containing real credentials
- ❌ **Do not** include secrets in pull request descriptions, commit messages, or issue comments
- ❌ **Do not** bypass the CI secret scanner

---

## Related Documents

- [api-keys.md](./api-keys.md) — API Key storage and lifecycle
- [jwt.md](./jwt.md) — JWT signing key management
- [audit-security.md](./audit-security.md) — Logging of secret-related events

---

## References

- [Cloudflare Workers Secrets Documentation](https://developers.cloudflare.com/workers/configuration/secrets/)
- [Wrangler CLI — Secret Commands](https://developers.cloudflare.com/workers/wrangler/commands/#secret)
- [OWASP Secrets Management Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html)
- [NIST SP 800-57 — Key Management](https://csrc.nist.gov/publications/detail/sp/800-57-part-1/rev-5/final)
- [detect-secrets by Yelp](https://github.com/Yelp/detect-secrets)
