# Content Rollback Process Workflow

This document details the operational guidelines, recovery pathways, and safety systems for executing content rollbacks within the Padhaku ecosystem.

---

## 1. Overview
Despite multi-stage validation and reviewer checks, defect-ridden, incorrect, or security-compromised educational content may occasionally bypass QA and become published. The **Rollback Process** is Padhaku-Core's safety-valve mechanism. It provides an immediate, transactional method to deprecate a corrupted version of a content item and restore the system state to a verified historical baseline.

---

## 2. Purpose
The rollback workflow is designed to:
*   Minimize student exposure to erroneous content (e.g., incorrect answer keys, offensive text, corrupted formatting) by reducing recovery time.
*   Enforce transactional reliability, ensuring database states and CDN caches are rolled back in unison.
*   Log rollbacks in an immutable trail for forensic audit and system-wide transparency.
*   Ensure zero database corruption and maintain data integrity for active student sessions.

---

## 3. Scope
The rollback process covers the following areas:
*   **Rollback Triggers**: Both manual administrator overrides and automated anomaly-detection alerts.
*   **Emergency Rollback Execution**: The fast-path pipeline bypassing normal content review cycles.
*   **Multi-Store State Synchronization**: Coordinates updates across relational databases, document stores, and cache layer platforms (Redis, CDN).
*   **Post-Rollback Audit Trail**: Capturing rollback metadata, reason, previous state, new state, and author.

---

## 4. Workflow Diagram
The following Mermaid diagram displays the end-to-end rollback execution path:

```mermaid
graph TD
    A[Identify Incident / Anomaly Trigger] --> B{Trigger Verification}
    
    B -->|False Positive| C[Dismiss Alert & Log]
    B -->|Verified Incident| D[Initiate Rollback Pipeline]
    
    D --> E[Lock Content Entity in Master DB]
    E --> F[Fetch Verified Historical Version from Audit DB]
    
    F --> G[Generate Rollback Database Transaction]
    G --> H[Create Snapshot Backup of Current Defective State]
    
    H --> I[Execute DB Transaction]
    I --> J{Transaction Successful?}
    
    J -->|No| K[Abort & Rollback DB State to Defective Snapshot & Page DevOps]
    J -->|Yes| L[Evict Cache Keys from Redis]
    
    L --> M[Purge CDN Content Endpoints]
    M --> N[Run Integration Validation Test Suite]
    
    N --> O{Tests Pass?}
    O -->|No| P[Flag Error, Bypass Cache, Trigger High-Severity Alert]
    O -->|Yes| Q[Unlock Content Entity]
    
    Q --> R[Write Rollback Entry to Audit Log]
    R --> S[Notify Quality Assurance & Content Creator]
```

---

## 5. Examples and Schemas

### 5.1 Rollback Action Payload
When an administrator triggers a rollback through the admin dashboard, the frontend issues a rollback command payload.

**API Endpoint**: `POST /api/v1/content/rollback`

**Request Payload**:
```json
{
  "rollback_id": "rlb_991022_8741",
  "content_id": "quiz_chem_valency_04",
  "target_version": "1.0.4",
  "reason": {
    "code": "INCORRECT_ANSWER_KEY",
    "description": "Question 3 marked option A (incorrect) as correct. Reverting to version 1.0.4 where option C was correctly flagged.",
    "incident_ticket": "inc_90112_chem"
  },
  "initiator": {
    "user_id": "usr_adm_991002",
    "role": "QA_DIRECTOR"
  },
  "options": {
    "bypass_draft_phase": true,
    "purge_downstream_cache": true,
    "send_notifications": true
  }
}
```

### 5.2 SQL Rollback Transaction Example
This pseudocode script illustrates the atomic database transaction used to safely update the database record and append to the audit trail.

```sql
BEGIN TRANSACTION;

-- 1. Create a point-in-time snapshot backup in the recovery schema
INSERT INTO content_snapshots_backup (content_id, version, content_payload, snapshot_at, backup_reason)
SELECT content_id, version, payload, NOW(), 'Pre-rollback snapshot for incident inc_90112_chem'
FROM content_records
WHERE content_id = 'quiz_chem_valency_04';

-- 2. Update the pointer of the active content to the target version
UPDATE content_records
SET 
  payload = (SELECT payload FROM content_history WHERE content_id = 'quiz_chem_valency_04' AND version = '1.0.4'),
  version = '1.0.4',
  updated_at = NOW(),
  status = 'published',
  lock_status = 'unlocked'
WHERE content_id = 'quiz_chem_valency_04';

-- 3. Write record into the rollback execution log
INSERT INTO content_rollback_log (rollback_id, content_id, reverted_from_version, reverted_to_version, initiator_id, reason_code, executed_at)
VALUES ('rlb_991022_8741', 'quiz_chem_valency_04', '1.0.5', '1.0.4', 'usr_adm_991002', 'INCORRECT_ANSWER_KEY', NOW());

COMMIT;
```

---

## 6. Best Practices
1.  **Always Snapshot Before Rollback**: Never overwrite records without writing a snapshot of the defective state to backup tables. This ensures that if the rollback was triggered in error, the defective state is preserved for investigation.
2.  **Locking Protocols**: Lock the content record (`SELECT ... FOR UPDATE` or resource-level lock flags) during the rollback transaction to prevent write-collisions if other publishers are running concurrently.
3.  **Atomic Cache Purges**: Invalidate Redis cache keys and issue CDN invalidate requests inside the same logical pipeline steps. If cache invalidation fails, mark the rollback action status as partial and retry immediately.
4.  **Dry-run Mode**: Always provide a `dry_run=true` API parameter to allow developers to simulate the database and state transitions without making real updates.
5.  **Strict Role-Based Access Control (RBAC)**: Limit rollback execution capability to Senior Content Admins, QA Leads, and automated system accounts with escalated permissions.

---

## 7. Future Enhancements
*   **Automatic Score Anomaly Detection**: Monitor real-time student quiz completion stats. If the average accuracy on a question drops below 5% within 10 minutes of a new version release, trigger an automatic rollback to the previous version and notify QA.
*   **Edge Cache Segmented Invalidations**: Invalidate caches selectively by country or region instead of performing global purges, reducing server load on localized content issues.
*   **Self-Healing Rollback Checkpoints**: Build automated reconciliation scripts that run hourly to verify database and cache consistency.

---

## 8. Common Mistakes
*   **Incomplete Cache Eviction**: Forgetting to purge CDN endpoints, resulting in students in some locations seeing the defective version while others see the rolled-back version.
*   **Ignoring Downstream Dependencies**: Rolling back a question without updating the parent assignment or lesson plan that expects a specific version schema, causing application-level crashes.
*   **Failing to Log the "Why"**: Executing rollbacks without linking them to incident tickets or reasons, making it impossible to audit and find the root cause of failures later.

---

## 9. References
*   [Audit Log Specifications](audit-log.md)
*   [Content Revision Process](revision-process.md)
*   [Security and Secrets Management](../security.md)
