# Backup Strategy

Backup intervals and retention parameters.

---

## 1. D1 Database backups
- **Interval**: Automated hourly snapshots via Cloudflare remote bindings.
- **Retention**: 30 days.

## 2. R2 Object Storage backups
- **Strategy**: Cross-region replication enabled on BUCKET bindings.
- **Lifecycle rules**: Archive logs older than 90 days.
