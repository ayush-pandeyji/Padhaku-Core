# Maintenance Runbook

Procedures for scheduled repository upkeep.

---

## 1. Upkeep Checklists
- **Weekly**: Query search metrics and resolve popular synonyms.
- **Monthly**: Review and compile AI Gateway cost consumption figures.
- **Bi-annual**: Rotate JWT signature keys.

## 2. Dynamic Settings Rotations
1. Add new signature keys to wrangler secrets:
```bash
wrangler secret put JWT_SECRET
```
2. Trigger deployment pipelines. Old sessions will expire gracefully on next route access checks.
