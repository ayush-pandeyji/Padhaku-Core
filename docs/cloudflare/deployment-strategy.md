# Deployment Strategy — Padhaku-Core

![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-181717?style=flat-square&logo=github)
![Wrangler](https://img.shields.io/badge/Deploy-Wrangler_CLI-F38020?style=flat-square&logo=cloudflare)
![Status](https://img.shields.io/badge/Strategy-Blue--Green-0078D4?style=flat-square)

## Overview

Padhaku-Core uses a GitHub Actions–driven deployment pipeline targeting Cloudflare Workers and Pages. The deployment strategy combines continuous delivery to staging with gated, reviewable deployments to production. Rollback capability is maintained at all times via Wrangler's built-in deployment versioning.

---

## Deployment Pipeline Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                     GitHub Repository                         │
│  feature/* ──► staging branch ──► main branch               │
└─────────────────┬──────────────────────┬────────────────────┘
                  │                      │
      Push to staging              Push to main
                  │                      │
                  ▼                      ▼
     ┌────────────────────┐   ┌────────────────────────┐
     │  GitHub Actions    │   │   GitHub Actions        │
     │  (staging deploy)  │   │  (production deploy)    │
     └────────┬───────────┘   └──────────┬─────────────┘
              │                          │
              ▼                          ▼
   ┌─────────────────────┐   ┌───────────────────────────┐
   │ wrangler deploy     │   │ wrangler d1 migrations    │
   │ --env staging       │   │ apply --env production    │
   └─────────────────────┘   │                           │
                             │ wrangler deploy           │
                             │ --env production          │
                             └───────────────────────────┘
```

---

## GitHub Actions Workflow

### Staging Deploy

```yaml
# .github/workflows/deploy-staging.yml
name: Deploy — Staging

on:
  push:
    branches: [staging]

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: staging
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 9

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Run tests
        run: pnpm test

      - name: Apply D1 Migrations (staging)
        run: pnpm wrangler d1 migrations apply padhaku-core-db-staging --env staging
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CF_API_TOKEN }}

      - name: Deploy Worker (staging)
        run: pnpm wrangler deploy --env staging
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CF_API_TOKEN }}
```

### Production Deploy

```yaml
# .github/workflows/deploy-production.yml
name: Deploy — Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-setup@v4
        with:
          version: 9

      - name: Install dependencies
        run: pnpm install --frozen-lockfile

      - name: Run tests
        run: pnpm test

      - name: Apply D1 Migrations (production)
        run: pnpm wrangler d1 migrations apply padhaku-core-db-prod --env production
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CF_API_TOKEN }}

      - name: Deploy Worker (production)
        run: pnpm wrangler deploy --env production
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CF_API_TOKEN }}
```

> [!IMPORTANT]
> The `CLOUDFLARE_API_TOKEN` must be stored in GitHub Actions Secrets for each environment. Use a scoped API token with only **Edit Workers** and **D1 Edit** permissions — never use an Account-level Global API Key.

---

## Blue-Green Deployment with Workers

Cloudflare Workers natively support blue-green deployments through **deployment versioning**. Every `wrangler deploy` creates a new versioned deployment, and traffic is gradually shifted.

### Gradual Traffic Routing (Canary Release)

```bash
# Deploy new version with 10% traffic split
wrangler versions upload
wrangler versions deploy --version <new-version-id> --percentage 10

# Monitor error rates, then increase gradually
wrangler versions deploy --version <new-version-id> --percentage 50
wrangler versions deploy --version <new-version-id> --percentage 100
```

This canary approach allows Padhaku-Core to expose a new AI agent model or major API change to 10% of real traffic before full rollout.

---

## Rollback Strategy

Cloudflare Workers retain the last 10 deployments. Rollback is instant — the previous version is already deployed at the edge; only the traffic pointer changes.

```bash
# List recent deployments
wrangler deployments list

# Roll back to the previous deployment (one-command)
wrangler rollback

# Roll back to a specific deployment version
wrangler rollback <deployment-id>
```

> [!TIP]
> Worker rollbacks take effect within seconds globally. D1 schema changes (migrations) are **not** automatically rolled back — always write forward-compatible migrations that work with both the old and new Worker code for at least one deployment cycle.

---

## Deployment Checklist

### Pre-Deployment

- [ ] All tests pass on the branch (`pnpm test`)
- [ ] D1 migration applied and validated in staging
- [ ] New secrets configured via `wrangler secret put --env production`
- [ ] Bundle size within limits (check `wrangler deploy --dry-run`)
- [ ] Breaking API changes coordinated with frontend team
- [ ] Rollback plan identified (previous deployment ID noted)

### Post-Deployment

- [ ] Health check endpoint returns `200` (`GET /health`)
- [ ] Cloudflare Workers analytics show stable error rate (<0.1%)
- [ ] D1 query latency within baseline (check Workers Metrics dashboard)
- [ ] AI agent routes responding within expected latency
- [ ] No elevated KV or R2 error rates in dashboard
- [ ] Canary traffic (if used) showing no regressions before full rollout

---

## Monitoring Post-Deployment

| Signal | Tool | Alert Threshold |
|---|---|---|
| Worker error rate | Cloudflare Workers Analytics | >0.5% over 5 min |
| P99 response latency | Workers Analytics | >2000ms |
| D1 row reads | D1 Metrics | >80% of daily limit |
| KV error rate | Workers Analytics | >0.1% |
| AI agent timeout rate | Custom Analytics Engine events | >2% |

---

## Related Documents

- [Environment Management](./environment-management.md)
- [Platform Limits](./platform-limits.md)
- [Workers Documentation](./workers.md)

---

## References

- [Wrangler Deploy](https://developers.cloudflare.com/workers/wrangler/commands/#deploy)
- [Workers Deployments & Versioning](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/)
- [Workers Rollback](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/rollbacks/)
- [Gradual Deployments](https://developers.cloudflare.com/workers/configuration/versions-and-deployments/gradual-deployments/)
