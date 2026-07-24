# Disaster Recovery Plan

Recovery operations during infrastructure failures.

---

## 1. Targets & Objectives
- **Recovery Time Objective (RTO)**: 15 minutes.
- **Recovery Point Objective (RPO)**: 1 hour (D1 backup resolution).

## 2. Recovery Steps (D1 Failure)
1. Restore database schema using the latest remote backup artifact.
```bash
wrangler d1 backup restore DB [backup-id]
```
2. Re-verify liveness and readiness health checks:
```bash
curl https://api.padhaku.app/v1/observability/health/readiness
```
