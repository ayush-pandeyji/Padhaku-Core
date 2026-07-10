# Content Approval and Publishing Process

This document defines the release pipelines, scheduling queue management, CDN sync mechanics, database transaction flows, and archiving protocols for content assets in the Padhaku Ecosystem.

---

## 1. Overview

After an asset completes the review phase and transitions to `APPROVED`, it must be safely released to the public database cluster and student-facing client applications. The Approval and Publishing Process controls this release cycle, managing time-sensitive publication schedules, database synchronization, cache invalidations, and deprecation sweeps.

---

## 2. Purpose

This specification is designed to:
*   Enforce security sign-offs based on content risk profiles (high-stakes vs. standard content).
*   Govern the scheduling engine to ensure reliable, timezone-neutral publishing.
*   Coordinate atomic database transactions across transactional records, search indexes, and vector stores.
*   Invalidate Content Delivery Network (CDN) cache nodes to prevent stale resources.

---

## 3. Scope

This process governs the final stages of the content lifecycle, specifically managing the transitions between:
`APPROVED` ──► `SCHEDULED` ──► `PUBLISHED` ──► `ARCHIVED` ──► `RESTORED`

This applies to all database sync workers, scheduler cron routines, CDN invalidation systems, and editorial access logs.

---

## 4. Approval Gates & Sign-Off Rules

Content cannot be published without meeting the specified approval thresholds based on target categories.

| Content Category | Risk Level | Approver Requirements | Action Rule |
| :--- | :--- | :--- | :--- |
| **High-Stakes Exams** (e.g., JEE/NEET Full Mock Tests) | High | **Dual Approval**: Requires sign-off from both the Head of Department (HOD) and Content Manager. | Both approvals must be logged in metadata before release. |
| **Weekly Worksheets & DPPs** | Medium | **Single Approval**: Sign-off from either the assigned Peer Reviewer or Content Manager. | Transition to `APPROVED` occurs automatically upon checklist submission. |
| **Current Affairs News** | Medium | **Single Approval**: Sign-off from the Magazine Editorial Agent or Editor. | Immediate publishing allowed upon review approval. |
| **Metadata & Tag Updates** | Low | **Automated Sign-Off**: Verification checks pass automatically if schemas match. | Bypasses human review; transitions directly to `APPROVED`. |

---

## 5. Timezone-Aware Scheduling Engine

To coordinate releases with curriculum calendars, Padhaku-Core implements a scheduled release queue.

1.  **Timestamp Standardization**: The system requires the metadata property `publish_at` to use ISO 8601 UTC representation (`YYYY-MM-DDTHH:mm:ss.sssZ`). Local system timezone offsets are rejected.
2.  **Scheduler Daemon (Cron Engine)**:
    *   A scheduler cron job executes **every 5 minutes**.
    *   The cron query scans the transactional database for resources where `status == "SCHEDULED"` and `publish_at <= CURRENT_TIMESTAMP_UTC`.
    *   For all matching items, the daemon triggers the publishing sync process.
3.  **Release Cycles**:
    *   *Daily Current Affairs*: Scheduled to publish automatically at `06:00:00.000Z` daily.
    *   *Weekly Mock Exams*: Scheduled to publish on Sundays at `09:00:00.000Z` to align with school mock exam test schedules.

---

## 6. CDN and Database Sync Workflow

When an asset is released, the publishing engine executes a sequence of atomic transactions to ensure data consistency across the network.

```mermaid
sequenceDiagram
    autonumber
    participant S as Scheduler Cron / Publisher
    participant DB as Transactional DB (PostgreSQL)
    participant VS as Vector Database (Pinecone)
    participant CDN as CDN Gateway (CloudFront)
    participant CL as Client Applications

    S->>DB: Start publishing transaction (Set status = PUBLISHED, published_at = NOW)
    activate DB
    DB-->>S: Transaction confirmation
    deactivate DB

    rect rgb(240, 255, 240)
        note right of S: Parallel Sync Operations
        S->>VS: Upsert embedding vector (metadata.id, content_hash)
        activate VS
        VS-->>S: Upsert confirmed (Index updated)
        deactivate VS

        S->>CDN: Dispatch cache invalidation request (/api/v1/assets/{id})
        activate CDN
        CDN-->>S: Invalidation request accepted
        deactivate CDN
    end

    S->>DB: Log transaction completion in audit history
    CDN->>CL: Serve fresh content on next user request
```

### Sync Step Explanations

1.  **Transactional Database Write**: The publisher updates the status from `APPROVED` or `SCHEDULED` to `PUBLISHED` and populates the `published_at` timestamp.
2.  **Vector Store Sync**: The publisher uploads the semantic vector embedding and metadata values (ID, subject tags, level) to the Pinecone or Milvus vector database, making it indexable for semantic search queries.
3.  **CDN Cache Invalidation**: The system dispatches an invalidation call to the CloudFront CDN endpoint (e.g., `/api/v1/assets/e9127d14-cb23-4560-84a1-b84570d9cfd1`) to clear any edge caches, ensuring clients fetch the revised content.

---

## 7. Archiving and Restoration Process

### Archiving Criteria
Content is transitioned to `ARCHIVED` under the following conditions:
*   **Curriculum Outdating**: Changes in exam boards (e.g., CBSE drops a topic) require deprecating related questions.
*   **Quality Demotion**: Discovered conceptual errors after publication that require removal from student search queries.
*   **Archiving Actions**: The system sets `status = "ARCHIVED"`, updates database indexes to exclude the item, and invalidates search indexes. The resource is preserved in cold storage for analytical history.

### Restoration Process
If an archived resource needs to be reused:
1.  An editor changes the status to `RESTORED`.
2.  **Forced Validation**: The database interceptor forces the status to `SCHEMA_VALIDATION` instantly. This ensures the legacy resource meets the latest schema regulations and validation formatting rules.
3.  **Review Path**: The item must proceed through a new human review cycle to confirm pedagogical accuracy before being published.

---

## 8. Examples

### Scenario: Publishing Payload Configuration

This payload shows a document configured in the `SCHEDULED` state, awaiting the scheduler daemon execution:

```json
{
  "id": "a51a8f23-5e8a-4d76-88ab-fcf2d1396a90",
  "topic": "Quantum Mechanics",
  "question_text": "What equation describes the wave function of a quantum-mechanical system?",
  "options": [
    "Schrodinger Equation",
    "Maxwell Equation",
    "Einstein Field Equation",
    "Navier-Stokes Equation"
  ],
  "correct_option_index": 0,
  "metadata": {
    "id": "a51a8f23-5e8a-4d76-88ab-fcf2d1396a90",
    "platform": "padhaku-portal",
    "created_by": "00f24dba-5fb0-430e-26e8-3b2ac5b9e29e",
    "created_at": "2026-07-10T14:00:00.000Z",
    "updated_at": "2026-07-10T14:10:00.000Z",
    "published_at": null,
    "publish_at": "2026-07-11T09:00:00.000Z",
    "version": 1,
    "language": "en",
    "status": "SCHEDULED",
    "visibility": "PUBLIC",
    "content_hash": "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2",
    "parent_id": null
  }
}
```

When the system time reaches `2026-07-11T09:00:00.000Z`, the Scheduler transitions this item to:
*   `status`: `"PUBLISHED"`
*   `published_at`: `"2026-07-11T09:00:00.000Z"`

---

## 9. Best Practices

1.  **Transactional Integrity**: Ensure database updates, vector upserts, and CDN invalidation actions execute within an atomic transaction pattern. If the vector database or CDN invalidation fails, roll back the database transaction to prevent unsynced records.
2.  **Queue Batches**: When scheduling weekly exam releases, batch transitions (e.g. updating 100 questions) in groups of 25 to avoid connection limits on database gateways.
3.  **Active Cache Warming**: After invalidating CDN caches for critical notes, send an automated request to the endpoint to preload it onto CDN edge servers before students query the resource.

---

## 10. Common Mistakes

*   **Omitting CDN Invalidation**: Updating an archived question's text without invalidating the CDN edge cache, leaving outdated information visible to students.
*   **Time-Skew Dependencies**: Relying on local server timestamps rather than database server UTC timestamps, causing items to publish up to several hours out of sync.
*   **Soft Deletion Bypass**: Deleting records from the database directly instead of transitioning them to `ARCHIVED`. Direct deletions break student performance analytics and historical reporting metrics.

---

## 11. References

*   **Status Transitions**: [content-lifecycle.md](file:///a:/GitHub/Padhaku-Core/docs/workflows/content-lifecycle.md)
*   **Metadata Specification**: [metadata.schema.md](file:///a:/GitHub/Padhaku-Core/schemas/common/metadata.schema.md)
*   **Standard Validation Constraints**: [validation-rules.md](file:///a:/GitHub/Padhaku-Core/schemas/validation-rules.md)
