# Database Overview

> **Scope:** Conceptual entity model across the four primary data domains in Padhaku-Core — Users, Content, Pipeline, and Knowledge.

---

## Diagram

```mermaid
erDiagram
    USER {
        string id
        string role
        string email
    }

    STUDENT {
        string id
        string user_id
        string grade
    }

    TEACHER {
        string id
        string user_id
        string subject
    }

    ADMIN {
        string id
        string user_id
        string permissions
    }

    QUESTION {
        string id
        string type
        string subject
        string topic
        string difficulty
        string status
    }

    QUIZ {
        string id
        string title
        string created_by
        string status
    }

    ASSIGNMENT {
        string id
        string title
        string due_date
        string status
    }

    NOTES {
        string id
        string title
        string subject
        string topic
        string status
    }

    CONTENT_JOB {
        string id
        string agent_type
        string status
        string created_at
    }

    REVIEW_QUEUE {
        string id
        string content_id
        string content_type
        string assigned_to
        string status
        float ai_score
    }

    AUDIT_LOG {
        string id
        string actor_id
        string action
        string entity_type
        string entity_id
        string timestamp
    }

    CURRICULUM {
        string id
        string name
        string board
        string grade
    }

    SUBJECT {
        string id
        string curriculum_id
        string name
    }

    TOPIC {
        string id
        string subject_id
        string name
        string order
    }

    USER ||--o{ STUDENT : "has role"
    USER ||--o{ TEACHER : "has role"
    USER ||--o{ ADMIN : "has role"

    TEACHER ||--o{ QUIZ : "creates"
    TEACHER ||--o{ ASSIGNMENT : "creates"
    QUIZ ||--|{ QUESTION : "contains"
    ASSIGNMENT ||--|{ QUESTION : "contains"

    CONTENT_JOB ||--o| QUESTION : "produces"
    CONTENT_JOB ||--o| NOTES : "produces"
    CONTENT_JOB ||--o| QUIZ : "produces"

    REVIEW_QUEUE ||--|| CONTENT_JOB : "reviews"
    ADMIN ||--o{ REVIEW_QUEUE : "processes"
    ADMIN ||--o{ AUDIT_LOG : "generates"

    CURRICULUM ||--|{ SUBJECT : "contains"
    SUBJECT ||--|{ TOPIC : "contains"
    TOPIC ||--o{ QUESTION : "tagged to"
    TOPIC ||--o{ NOTES : "tagged to"
```

---

## Explanation

The Padhaku-Core data model is organised into four conceptual domains, each reflecting a distinct concern of the platform.

**Users Domain** models the identity and role hierarchy. Every person in the system is represented by a `USER` record carrying core identity attributes. Role-specific extensions — `STUDENT`, `TEACHER`, and `ADMIN` — hang off the user record and carry attributes relevant to each role. This single-table identity approach allows a user to hold multiple roles (e.g., a teacher who is also an admin) without duplication.

**Content Domain** holds the intellectual assets of the platform: individual `QUESTION` records (the atomic unit), `QUIZ` sets (ordered collections of questions), `ASSIGNMENT` sets (problem sets with deadlines), and `NOTES` (long-form study material). Each content record carries a `status` field that tracks its lifecycle from draft through to published.

**Pipeline Domain** is the operational backbone of content creation and review. `CONTENT_JOB` records track every AI generation request dispatched to an agent, including the agent type and current execution status. `REVIEW_QUEUE` entries are created when a job completes and require human or automated sign-off before publication. `AUDIT_LOG` provides a tamper-evident record of every state-changing action performed by any actor.

**Knowledge Domain** models the curriculum hierarchy that gives content its educational context. A `CURRICULUM` (e.g., CBSE Grade 10) contains `SUBJECT` records, each of which contains `TOPIC` records. Questions and notes are tagged to topics, enabling curriculum-aligned search and recommendation.

---

## Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| Role extension tables | Avoids nullable column sprawl; each role has a clean, typed schema |
| Content status on every entity | Lifecycle filtering is a first-class query operation across all content types |
| Audit log as append-only | Provides a compliance-grade action trail without mutating any source records |
| Topic-level tagging | Enables fine-grained curriculum alignment and gap-analysis queries |

---

## Related Documents

- [Workflow Overview](./workflow-overview.md)
- [Database Schema Reference](../database/README.md)
- [API Architecture](./api-architecture.md)
- [← Diagrams Index](./README.md)
