# Publisher Agent Technical Specification

This document provides the formal technical specification for the **Publisher Agent** in Padhaku-Core, focusing on transaction safety and rollback protocols.

---

## 1. Inputs
Approved deployment payloads trigger db updates.

### Ingestion Request Schema
```json
{
  "publish_job_id": "uuid-v4",
  "targets": ["portal_prod", "juniors_prod"],
  "content_payload": {
    "metadata": {
      "id": "uuid-v4",
      "version": 1,
      "content_hash": "c2cf24db..."
    },
    "data": {}
  },
  "signature_verification": {
    "signer_public_key_id": "key-22a8",
    "signature": "base64-encoded-rsa-signature"
  }
}
```

---

## 2. Outputs
Logs detailing transaction states and edge cache invalidation reports.

### Deployment Summary Output Schema
```json
{
  "publish_job_id": "uuid-v4",
  "status": "SUCCESS | ROLLED_BACK",
  "timestamp": "ISO-8601-Timestamp",
  "deployments": [
    {
      "database": "portal_prod",
      "affected_records": ["uuid-v4"],
      "cache_invalidated": true
    }
  ],
  "error": null
}
```

---

## 3. Detailed Rollback Protocols
To prevent database corruption, incomplete states, or broken student references, the agent implements an automated **Two-Phase Commit Rollback Protocol**:

```
 [Deployment Triggered]
         │
         ▼
 ┌───────────────┐
 │1. Pre-Snapshot│ (Reads existing document states; caches in memory)
 └───────┬───────┘
         │
         ▼
 ┌───────────────┐
 │ 2. Transaction│ (Executes writes across all targets)
 └───────┬───────┘
         │
         ├──► [Write Fails / Timeout] ────────────────────┐
         │                                                │
         ▼                                                ▼
 ┌───────────────┐                                ┌───────────────┐
 │ 3. Verification│ (Runs post-write smoke checks) │ 4. Revert     │
 └───────┬───────┘                                │  Snapshot     │ (Overwrites target tables
         │                                        └───────┬───────┘  with pre-snapshot cached data)
         ├──► [Verification Fails] ───────────────────────┘
         │                                                │
         ▼                                                ▼
 ┌───────────────┐                                ┌───────────────┐
 │ 5. CDN Flush  │ (Invalidates routes)           │ 6. Send Alert │ (Notifies engineering)
 └───────────────┘                                └───────────────┘
```

### Steps:
1. **Pre-Snapshot Logging**: Before executing any overwrite or insert, the publisher fetches the existing records for target IDs and holds their hashes and structures in a temporary cache.
2. **Atomic Write Set Execution**: The agent initiates database transaction queries. If any target database (e.g. `portal_prod`) throws a connection pool error or document block, the transaction is immediately cancelled.
3. **Post-Write Validation Check**: Post-transaction write validation queries run to confirm the newly written data matches the target checksum and matches active schemas.
4. **Reversion Actions (Triggered on step 2 or 3 failure)**:
   - All written IDs are target deleted or overwritten with the pre-snapshot cache content.
   - Index tables are reverted to the previous version counter.
5. **CDN Cache Recovery**: If a cache invalidation call has already completed before step 3 failure, a purge-all request is emitted to Cloudflare for target domains to prevent stale indices from displaying.
6. **Pager Dispatch**: The agent publishes an alert payload directly to the Notification Agent (`queue.notification.transactional`) with priority `CRITICAL` mapping to engineering dashboard pagers.

---

## 4. Dependencies
- **Database Adapters**: Google Firestore SDK / MongoDB Driver.
- **Cache Endpoint**: Cloudflare API Client.
- **Crypto Engine**: Node Crypto or Python Cryptography module.

---

## 5. Configuration
Key environment configurations:

| Environment Variable | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `DB_WRITE_TIMEOUT_MS`| Integer | `3000` | Timeout threshold before trigger rollback. |
| `CDN_PURGE_ZONE_KEY` | String | (Required) | API Zone keys for Cloudflare purges. |
| `MAX_ACTIVE_TRANSACTIONS`| Integer | `50` | Concurrent deployment safety throttle limit. |

---

## 6. Communication Rules
- **Ingestion Channels**: Subscribes to RabbitMQ queue `queue.publisher.deploy`.
- **Alert Channels**: Publishes directly to `exchange.alerts` with routing key `system.rollback`.

---

## 7. Security
- **Role Scopes**: IAM policies restrict the agent's credentials to writing only specific study-material collections, preventing access to billing or user tables.
- **Signature Audits**: Enforces SHA-256 with RSA-2048 verification.
