# Publisher Agent Operational Documentation

This document describes the operational instructions, logging format, metrics collection, error recovery, and future roadmap improvements for the **Publisher Agent**.

---

## 1. Error Handling & Troubleshooting
The publisher prioritizes database state safety over availability.

| Error Code | Trigger Condition | Recommended Resolution |
| :--- | :--- | :--- |
| `ERR_INVALID_SIGNATURE` | Cryptographic verification of the approval block fails. | Check keys; reject the deploy payload; log signer details. |
| `ERR_TRANSACTION_ABORTED`| Target database connection drops during commit phase. | Triggers rollback protocols; check database cluster connection pools. |
| `ERR_CDN_PURGE_FAILED` | Cloudflare API returns an error or times out. | Retries purging; log CDN errors; alert cache operator. |
| `ERR_INTEGRITY_MISMATCH`| Written document hash does not match input hash. | Triggers rollback protocols; inspect target storage sectors. |

---

## 2. Retry Strategy
- **Database Writes**: No automatic write retries on failed transaction executions (triggers rollbacks immediately).
- **Database Connection**: Retries database pool connection lookup up to `3` times with a `500ms` fixed backoff.
- **CDN Invalidation**: Exponential backoff with jitter:
  - Base delay = `2s`, factor = `2`, max retries = `4`.
- **Dead Letter Queue (DLQ)**: Aborted deployments dump their input payloads to `dlq.publisher.aborted` for security audits.

---

## 3. Logging Strategy
Standard output prints structured trace logs with correlation IDs.

### Structured Log Layout
```json
{
  "timestamp": "2026-07-10T14:20:00.123Z",
  "level": "INFO",
  "correlation_id": "req-98f98a21-98cc",
  "agent": "publisher-agent",
  "publish_job_id": "pub-98a2118f",
  "message": "Publish transaction successfully committed to portal_prod",
  "meta": {
    "targets_written": ["portal_prod"],
    "records_affected": 12,
    "duration_ms": 340
  }
}
```

---

## 4. Metrics & KPIs
Runtimes track:
- **Rollback Rate**: Target $0\%$, flag alerts if rollback rate exceeds $\ge 0.5\%$.
- **Write Latency**: Target write and commit phase duration $\le 500$ ms.
- **Cache Purge Latency**: Time to complete Cloudflare zone purges (target $\le 3000$ ms).
- **Deploy Volume**: Count of successfully published daily assets.

---

## 5. Future Improvements
- **Blue-Green Database Deployments**: Deploying to staging tables first and running atomic route-switches to eliminate lock delays on live student queries.
- **Distributed Lock Management**: Utilizing Redis locks to prevent concurrent publish jobs from running overlap updates on identical collections.
- **Automated Schema Migrations**: Enabling the publisher agent to inspect database schema updates and execute index migrations during deploys.
