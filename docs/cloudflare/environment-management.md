# Environment Management — Padhaku-Core

![Environments](https://img.shields.io/badge/Environments-3-6366F1?style=flat-square)
![Wrangler](https://img.shields.io/badge/Tool-Wrangler-F38020?style=flat-square&logo=cloudflare)
![Secrets](https://img.shields.io/badge/Secrets-Encrypted-brightgreen?style=flat-square)

## Overview

Padhaku-Core operates across three isolated environments: **development**, **staging**, and **production**. Each environment has its own set of bindings, secrets, and configuration values. The `wrangler.toml` file is the single source of truth for environment topology, while `wrangler secret` and `.dev.vars` manage sensitive values.

Strict environment isolation ensures that:
- No development or test data ever reaches production databases
- Secrets are never shared across environments
- New features can be validated in staging before production promotion

---

## Environments Overview

| Environment | Trigger | Domain | Audience |
|---|---|---|---|
| `development` | `wrangler dev` (local) | `localhost:8787` | Individual developer |
| `staging` | Push to `staging` branch | `staging.api.padhaku.com` | QA, internal team |
| `production` | Push to `main` branch | `api.padhaku.com` | All users |

---

## `wrangler.toml` Environment Sections

The base `wrangler.toml` defines production defaults. Named `[env.*]` blocks override specific values per environment:

```toml
# wrangler.toml

name              = "padhaku-core-api"
main              = "src/index.ts"
compatibility_date = "2024-09-23"
compatibility_flags = ["nodejs_compat"]

# ─── Production (default) ────────────────────────────────────
routes = [
  { pattern = "api.padhaku.com/*", zone_name = "padhaku.com" }
]

[vars]
ENVIRONMENT = "production"
LOG_LEVEL   = "warn"

[[d1_databases]]
binding       = "DB"
database_name = "padhaku-core-db-prod"
database_id   = "xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"

[[kv_namespaces]]
binding = "SESSIONS"
id      = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"

[[r2_buckets]]
binding     = "ASSETS"
bucket_name = "padhaku-core-assets-prod"

# ─── Staging ─────────────────────────────────────────────────
[env.staging]
routes = [
  { pattern = "staging.api.padhaku.com/*", zone_name = "padhaku.com" }
]

[env.staging.vars]
ENVIRONMENT = "staging"
LOG_LEVEL   = "info"

[[env.staging.d1_databases]]
binding       = "DB"
database_name = "padhaku-core-db-staging"
database_id   = "yyyyyyyy-yyyy-yyyy-yyyy-yyyyyyyyyyyy"

[[env.staging.kv_namespaces]]
binding = "SESSIONS"
id      = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"

[[env.staging.r2_buckets]]
binding     = "ASSETS"
bucket_name = "padhaku-core-assets-staging"
```

---

## Secrets Management

Secrets are sensitive values (API keys, JWT signing keys, webhook secrets) that must **never** appear in `wrangler.toml` or source code. They are encrypted and stored by Cloudflare, then injected into Workers at runtime.

### Setting Secrets

```bash
# Set a secret for production (default environment)
wrangler secret put JWT_SECRET

# Set a secret for staging
wrangler secret put JWT_SECRET --env staging

# Set Gemini API key for production
wrangler secret put GEMINI_API_KEY
```

### Listing Secrets

```bash
# List all secret names (values are never revealed)
wrangler secret list
wrangler secret list --env staging
```

### Deleting a Secret

```bash
wrangler secret delete JWT_SECRET --env staging
```

### Rotating a Secret

```bash
# Simply re-run put — it overwrites the existing value atomically
wrangler secret put JWT_SECRET
```

> [!IMPORTANT]
> Secrets set via `wrangler secret put` are environment-scoped. A secret set for production is **not** automatically available in staging. Each environment must have its own secrets configured explicitly.

---

## Secret Inventory

| Secret Name | Purpose | Environments |
|---|---|---|
| `JWT_SECRET` | JWT signing and verification | All |
| `GEMINI_API_KEY` | Google Gemini API access | All |
| `WEBHOOK_SECRET` | Inbound webhook validation (HMAC) | staging, production |
| `AI_GATEWAY_TOKEN` | Cloudflare AI Gateway auth token | All |
| `ADMIN_API_KEY` | Internal admin panel auth | staging, production |

---

## `.dev.vars` for Local Development

The `.dev.vars` file provides secrets to `wrangler dev` for local development. It mirrors the format of a `.env` file:

```ini
# .dev.vars
# ─── NEVER commit this file to version control ───────────────
JWT_SECRET=dev-only-jwt-secret-replace-in-staging
GEMINI_API_KEY=AIzaSy...development-key
WEBHOOK_SECRET=dev-webhook-secret
AI_GATEWAY_TOKEN=dev-ai-gateway-token
```

> [!CAUTION]
> `.dev.vars` must be listed in `.gitignore`. Committing real API keys — even development keys — to version control is a security violation. Use placeholder or sandbox-tier keys for local development only.

```gitignore
# .gitignore
.dev.vars
.wrangler/
```

---

## Environment Promotion Workflow

New features and changes follow a linear promotion path: development → staging → production.

```
Feature Branch
     │
     ▼
wrangler dev (local D1 + KV + R2)
     │ manual smoke test
     ▼
staging branch → auto-deploy to staging
     │ QA + automated tests
     ▼
PR to main → review → merge
     │
     ▼
GitHub Actions → wrangler deploy --env production
```

### Promotion Checklist

- [ ] All automated tests pass on the feature branch
- [ ] Staging D1 migrations applied and validated
- [ ] Staging smoke tests complete (core flows: auth, AI agent, content delivery)
- [ ] New secrets added to production via `wrangler secret put`
- [ ] PR reviewed and approved
- [ ] Production D1 migration applied immediately before Worker deploy

---

## Related Documents

- [Deployment Strategy](./deployment-strategy.md)
- [Bindings Reference](./bindings.md)
- [Workers Documentation](./workers.md)
- [Platform Limits](./platform-limits.md)

---

## References

- [Wrangler Environments](https://developers.cloudflare.com/workers/wrangler/environments/)
- [Wrangler Secrets](https://developers.cloudflare.com/workers/configuration/secrets/)
- [Cloudflare Environment Variables](https://developers.cloudflare.com/workers/configuration/environment-variables/)
