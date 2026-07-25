# Cloudflare Worker Deployment & Rollback Guide

This guide details deployment commands, release strategies (Canary/Blue-Green), rollbacks, and SRE disaster recovery.

---

## 🚀 Deployment Commands

Before deploying, ensure you run quality checks and build steps:
```bash
# Typecheck, lint, and run tests
npm run typecheck
npm run lint
npm run test
```

### 1. Local Development Mode
Runs a local emulation server (using Miniflare) with emulated D1, KV, and R2:
```bash
npm run dev
```

### 2. Deploy to Staging Environment
Deploys the codebase to the Cloudflare staging environment:
```bash
npx wrangler deploy --minify --env staging
```

### 3. Deploy to Production Environment
Deploys the codebase to the Cloudflare production environment:
```bash
npx wrangler deploy --minify --env production
```

---

## 🚦 Deployment & Release Strategies

### 1. Zero-Downtime Deployment
Cloudflare Workers deployments are atomic. When a new version is uploaded, it is instantiated in the global edge network. As traffic shifts, requests are routed seamlessly to the new instance without dropped connections, ensuring zero-downtime out-of-the-box.

### 2. Canary Deployment Strategy
For high-risk updates, use Cloudflare's gradual rollouts to deploy the new version to a subset of edge nodes:
```bash
# Deploys the new version but routes only 10% of traffic to it
npx wrangler deploy --minify --env production --percentage 10
```
Monitor error rates. If successful, increase to 50%, then 100%:
```bash
npx wrangler deploy --minify --env production --percentage 100
```

### 3. Blue/Green Deployment Strategy
1. **Provision two environments**: `staging` (Green) and `production` (Blue).
2. Deploy changes to `staging` (Green) and run tests.
3. Switch DNS Custom Domain mappings in the Cloudflare Dashboard to point `api.padhakuportal.in` from the Blue worker to the Green worker triggers.

---

## 🔄 Emergency Recovery & Rollback Plan

If a critical issue occurs post-deploy:

### 1. Instant Version Rollback
1. View the deployment history:
   ```bash
   npx wrangler versions list --env production
   ```
2. Roll back immediately to the last stable version:
   ```bash
   npx wrangler rollback --env production
   ```

### 2. Disaster Recovery Plan (Database Corruptions)
If D1 database experiences write issues:
1. **Switch to Read-Only Mode**: Update the environment variables in `wrangler.jsonc` (set `SEARCH_INDEXING: "false"` or use custom flags) and deploy immediately.
2. **Apply D1 Backup Restore**: In the Cloudflare Dashboard under **D1**, select the database and restore the automated daily backup snapshot.
3. Apply outstanding migrations since the backup manually using `wrangler d1 execute`.
