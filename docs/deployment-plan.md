# Deployment Blueprint

This document outlines environment setups, deployment flows, and rollback plans for **Padhaku-Core**.

---

## 1. Environment Architecture
- **Development**: Local sandboxes and test branches.
- **Staging**: Complete replica of production environment, connected to Padhaku Portal Staging. Used for release candidate verification.
- **Production**: Live environment powering ecosystem applications.

---

## 2. Pipeline Stages
```
Commit ──> CI (Lint, Test, Validate) ──> Build Docker Image ──> Staging ──> Verify ──> Production
```

1. **Trigger**: Code pushed to `develop` or `main`.
2. **Analysis**: CI checks structure, validates schemas, and runs linting.
3. **Containerization**: Packaged into a Docker container.
4. **Deploy Staging**: Image deployed to staging cluster.
5. **Verify**: Automation checks integration points.
6. **Promotion**: Deploy to production cluster using rolling update strategy.

---

## 3. Rollback Procedures
- **Automatic**: Triggered if health checks fail during deployment.
- **Manual**: Triggered by running the rollback script in `scripts/`. Reverts target cluster to the last stable container tag.
