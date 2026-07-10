# Deployment Blueprint — Padhaku-Core

This document outlines environment setups, deployment workflows, and rollback procedures for Padhaku-Core on the Cloudflare platform.

---

## 1. Environment Architecture

Padhaku-Core utilizes three distinct environments:

- **Development**: Local sandbox emulated using `wrangler dev --local`. Developers test locally before pushing.
- **Staging**: Edge deployment running in staging configuration (binding to staging D1/KV/R2 resources). Used for validation of release candidates.
- **Production**: Edge deployment serving production traffic, connected to production databases and AI model pipelines.

---

## 2. CI/CD Pipeline Stages

Deployments are coordinated using GitHub Actions and Wrangler CLI.

```
Commit ──> CI (Lint, Test, Schema Validate) ──> Deploy to Staging ──> Integration Test ──> Deploy to Production
```

1. **Trigger**: Code is merged into `develop` (triggers Staging) or `main` (triggers Production).
2. **Analysis**: CI runner runs formatting checks, ESLint, TypeScript compilation, and JSON schema tests.
3. **Staging Deploy**: Wrangler publishes the Worker assets to Cloudflare under the staging environment:
   ```bash
   npx wrangler deploy --env staging
   ```
4. **Validation**: Automated health-checks and integrations tests run against the staging endpoints.
5. **Production Promote**: The release manager approves the promotion. The code is merged to `main`, and GitHub Actions runs the production deployment:
   ```bash
   npx wrangler deploy --env production
   ```

---

## 3. Rollback Procedures

- **Automatic Rollback**: Cloudflare automatically stops routing traffic to a new deployment if Worker startup fails (0ms cold start validation).
- **Manual Rollback**: If application-level failures (e.g., database query exceptions) are discovered after deploy, run the Wrangler rollback command to immediately restore the last stable deployment version:
   ```bash
   npx wrangler rollback --env production
   ```
- For details, see the [Cloudflare Deployment Strategy Specification](file:///a:/GitHub/Padhaku-Core/docs/cloudflare/deployment-strategy.md).
