# Content Publishing Process Workflow

This document details the operational standards, system architecture, and validation checks governing the publishing lifecycle of AI-generated and human-reviewed educational content within the Padhaku ecosystem.

---

## 1. Overview
The **Publishing Process** in Padhaku-Core is the final execution phase in the content generation pipeline. It transitions validated, non-duplicate, and approved educational materials (such as quizzes, assignments, and study resources) from an internal `approved` state to an active, consumer-facing `published` state. This process ensures that content is correctly serialized, sync-validated, and delivered to consumer platforms, specifically **Padhaku Portal** and **Padhaku Juniors**.

---

## 2. Purpose
The purpose of this document is to establish a rigorous, highly-available, and predictable process for content delivery. It guarantees that:
*   Only fully validated and authorized content is made visible to students.
*   System operators can control the release timing via immediate or scheduled publishing mechanisms.
*   The system maintains complete consistency across multi-tenant databases.
*   No system changes or content rollouts occur without automated sanity checks and immutable log trails.

---

## 3. Scope
This workflow covers the following components and actions:
*   **Publisher Agent Orchestration**: The controller agent responsible for executing the publishing workflow.
*   **Immediate Publishing**: The synchronous, low-latency pathway for instant content availability.
*   **Scheduled Publishing**: The asynchronous, queue-driven pathway for release timing configurations (e.g., date, time, timezone).
*   **Sync Validation**: Verification of delivery and database updates across Padhaku Portal and Padhaku Juniors.
*   **Failure and Retry Policies**: Circuit breakers and dead-letter queues (DLQ) for network and transactional faults.

---

## 4. Workflow Diagram
The following Mermaid diagram outlines the complete lifecycle of a publish request, highlighting both immediate and scheduled workflows:

```mermaid
graph TD
    A[Content Review Approved] --> B{Publish Type}
    
    B -->|Immediate| C[Initiate Immediate Publish]
    B -->|Scheduled| D[Register Scheduled Job]
    
    %% Scheduled Pathway
    D --> E[Cron/Scheduler Scans Queue]
    E --> F{Scheduled Time Reached?}
    F -->|No| E
    F -->|Yes| G[Initiate Scheduled Publish]
    
    %% Common Processing
    C --> H[Run Pre-Publish Validations]
    G --> H
    
    H --> I{Validations Pass?}
    I -->|No| J[Mark Job Failed & Trigger Alert]
    I -->|Yes| K[Create Database Transaction]
    
    K --> L[Update Status to 'Publishing']
    L --> M[Sync to Padhaku Portal DB]
    L --> N[Sync to Padhaku Juniors DB]
    
    M --> O{Sync Success?}
    N --> O
    
    O -->|Yes| P[Update Status to 'Published']
    O -->|No| Q[Rollback Transaction & Send to Retry Queue]
    
    Q --> R{Retry Count < Max?}
    R -->|Yes| H
    R -->|No| S[Move to Dead-Letter Queue & Log Incident]
    
    P --> T[Create Audit Log Entry]
    S --> T
```

---

## 5. Examples and Schemas

### 5.1 Immediate Publish Request
An immediate publish request is triggered directly when a reviewer completes manual approval or when auto-publishing is enabled for trusted pipelines.

**API Endpoint**: `POST /api/v1/content/publish`

**Request Payload**:
```json
{
  "request_id": "req_pub_987654321_01",
  "content_id": "quiz_calc_limits_004",
  "publish_type": "IMMEDIATE",
  "initiator": {
    "user_id": "usr_adm_884920",
    "role": "CONTENT_ADMIN"
  },
  "targets": [
    "padhaku-portal",
    "padhaku-juniors"
  ],
  "override_safety_checks": false
}
```

### 5.2 Scheduled Publish Job
A scheduled publish job is created when content is flagged for future release. The system stores this metadata in the scheduled jobs queue.

**API Endpoint**: `POST /api/v1/content/schedule`

**Request Payload**:
```json
{
  "schedule_id": "sch_job_11223344_99",
  "content_id": "asm_phys_vectors_101",
  "publish_type": "SCHEDULED",
  "publish_at": "2026-07-15T08:00:00Z",
  "timezone": "UTC",
  "initiator": {
    "user_id": "usr_agt_math_quizzer",
    "role": "AI_GENERATION_AGENT"
  },
  "targets": [
    "padhaku-portal"
  ]
}
```

### 5.3 Database State Transition Schema
This represents the entity definition and state transition metadata inside the Padhaku core database.

```json
{
  "content_id": "quiz_calc_limits_004",
  "version": "1.0.0",
  "publishing_state": {
    "current_status": "published",
    "previous_status": "approved",
    "history": [
      {
        "status": "draft",
        "timestamp": "2026-07-10T14:00:00Z",
        "actor": "usr_agt_math_quizzer"
      },
      {
        "status": "approved",
        "timestamp": "2026-07-10T14:15:00Z",
        "actor": "usr_adm_884920"
      },
      {
        "status": "publishing",
        "timestamp": "2026-07-10T14:25:34Z",
        "actor": "sys_publisher_agent"
      },
      {
        "status": "published",
        "timestamp": "2026-07-10T14:25:36Z",
        "actor": "sys_publisher_agent"
      }
    ],
    "targets_synced": {
      "padhaku-portal": {
        "synced": true,
        "synced_at": "2026-07-10T14:25:35Z",
        "transaction_id": "txn_portal_990112"
      },
      "padhaku-juniors": {
        "synced": true,
        "synced_at": "2026-07-10T14:25:36Z",
        "transaction_id": "txn_juniors_881022"
      }
    }
  }
}
```

---

## 6. Best Practices
1.  **Atomic Transactions**: Always execute multi-destination publishing within localized database transactions. If syncing to Padhaku Portal succeeds but Padhaku Juniors fails, rollback both states to maintain consistency.
2.  **UTC Normalization**: Store all schedule timestamps in Coordinated Universal Time (UTC). Resolve client-local timezones at the API layer, and convert them to UTC before committing them to the scheduler database.
3.  **Pre-Publish Validation**: Run automated checks directly before committing the publish action. Ensure the schema validation checks (e.g., checking if options are present in MCQs, ensuring image URLs are reachable) are re-run, as the database rules might have changed between content approval and publishing time.
4.  **Idempotent Execution**: Require an idempotency key (`request_id` or `schedule_id`) for all publishing requests to avoid double-publishing or duplicated database entries during API retries.
5.  **Rate Limiting**: Limit active publishing threads to prevent database lock contention, especially during scheduled bulk releases at top-of-the-hour marks.

---

## 7. Future Enhancements
*   **Canary Publishing**: Enable rollouts of content to a small percentage of test users before releasing to the entire student body.
*   **Dynamic Load Scheduling**: Adjust scheduled publication windows automatically based on portal traffic volumes, avoiding publish events during heavy examination windows.
*   **Multi-Region Sync Pipelines**: Distribute content across geographically distributed database read-replicas with instant cache eviction triggers.

---

## 8. Common Mistakes
*   **Ignoring Downstream Cache Eviction**: Failing to invalidate Redis or CDN caches after publishing, causing students to receive old content schemas or cached 404 pages.
*   **Timezone Hardcoding**: Scheduling jobs in the server's local timezone (e.g., IST/PST) rather than standardized UTC, leading to out-of-sync release windows.
*   **Bypassing Validation on Re-publish**: Assuming that content requires no re-validation during scheduled publishing runs because it was validated when approved.

---

## 9. References
*   [Content Lifecycle Workflow](../workflow.md)
*   [Database Architecture Standards](../architecture.md)
*   [Security and Secrets Management](../security.md)
*   [Audit Log Specifications](audit-log.md)
