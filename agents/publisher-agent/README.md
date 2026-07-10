# Publisher Agent

The **Publisher Agent** is responsible for deploying, synchronizing, and indexing approved study assets (such as quizzes, daily digests, and study notes) to target production databases (including Padhaku Portal and Padhaku Juniors). It validates cryptographic signatures on incoming assets and triggers cache invalidation workflows.

---

## 1. Purpose
The agent acts as the gateway to the live production database environment. It ensures that only fully approved, verified, and correctly formatted learning materials are visible to students, and maintains transactional database consistency through built-in rollback protocols.

---

## 2. Responsibilities
- **Signature Verification**: Verifying the cryptographic signature of the approval team on content payloads.
- **Production Synchronization**: Deploying approved documents to production database shards (Firestore, MongoDB).
- **Index Management**: Registering new content in the master index tables for student search and navigation.
- **Cache Invalidation**: Triggers webhook calls to CDN edge caches (e.g. Cloudflare) to ensure updates reflect immediately in student client apps.
- **Rollback Operations**: Automatically reverting database states and index references if deployments encounter anomalies.

---

## 3. Scope
- **In-Scope**:
  - Deploying reviewed study resources to target databases.
  - Verification of approval metadata and cryptographic hashes.
  - Invalidating edge caching endpoints for modified routes.
  - Reverting failed database update sets.
- **Out-of-Scope**:
  - Reviewing, scoring, or correcting the contents of study assets (delegated to human editors).
  - Deploying code updates, infrastructure configurations, or container images (handled by CI/CD scripts).
  - Managing user profiles or student subscription statuses.

---

## 4. Inputs & Outputs

### Inputs
- **Reviewed Content Block**: Target database destination list, content record payload, and the validation team's RSA signature.

### Outputs
- **Deployment Status Report**: Record ID list, CDN cache status logs, and verified deploy timestamps.

---

## 5. Related Agents & Integrations
- **[content-validator](file:///a:/GitHub/Padhaku-Core/agents/content-validator/)**: Verifies structure checks before content moves to review.
- **[notification-agent](file:///a:/GitHub/Padhaku-Core/agents/notification-agent/)**: Dispatches alerts to students once content goes live.
- **[scheduler-agent](file:///a:/GitHub/Padhaku-Core/agents/scheduler-agent/)**: Manages scheduled release timings.

---

## 6. Non-Responsibilities
- Does not generate new study materials.
- Does not control student forum or comment boards.
- Does not access user billing databases.

---

## 7. Examples
Below is an example of a publishing request processed by the agent:

```json
{
  "publish_job_id": "pub-98a2118f",
  "targets": ["portal_prod"],
  "content_payload": {
    "id": "q_982c76d1",
    "type": "quiz",
    "title": "Constitutional Amendment Procedures"
  },
  "approval_block": {
    "signer_id": "reviewer-98bc",
    "signature": "base64-rsa-encrypted-signature-string",
    "approved_at": "2026-07-10T13:00:00Z"
  }
}
```

---

## 8. Acceptance Criteria
- Cryptographic signatures must validate successfully before any database write is executed.
- Database deployment writes must be isolated as atomic transactions.
- CDN cache invalidations must execute within 5 seconds of database sync.
- Post-deployment smoke tests must verify readability of written records.

---

## 9. Definition of Done (DoD)
1. Unit tests for signature verification and rollback transactions pass.
2. Verified that database connection failures trigger the rollback engine.
3. Multi-database deploy integration tests pass.
4. Documentation updated.
5. Code merged to development branches.
