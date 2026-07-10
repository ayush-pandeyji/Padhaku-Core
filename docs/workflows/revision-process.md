# Content Revision Process Workflow

This document outlines the systematic, version-controlled workflow for revising educational content within the Padhaku ecosystem. It describes how corrections, enhancements, and curriculum updates are proposed, reviewed, compared, and merged.

---

## 1. Overview
In a dynamic educational environment, content is subject to continuous refinement based on student performance data, editorial corrections, curriculum updates, and AI validator feedback. The **Revision Process** in Padhaku-Core provides a structured version-control system for content objects. Rather than overwriting active records directly, the platform tracks changes through structured revision requests, generates diffs for review, and applies updates using semantic versioning rules.

---

## 2. Purpose
The revision process is designed to:
*   Prevent accidental modifications or degradation of live content.
*   Retain a complete historical record of content versions for historical comparison and analytics consistency.
*   Provide editors and validation agents with comparative diff tools to evaluate updates before release.
*   Maintain schema backward compatibility to prevent breaking downstream clients (Portal, Juniors).

---

## 3. Scope
This workflow covers:
*   **Revision Request Submission**: Manual submissions by educators or automatic triggers from QA/AI feedback.
*   **Tracking and Queuing**: Tracking revision states through the lifecycle (`submitted`, `in-review`, `approved`, `merged`, `rejected`).
*   **Comparison and Diff Generation**: Structuring comparisons between the current active version and the proposed update.
*   **Validation and Merging**: Running automated validators on the revision, upgrading version numbers, and deploying the update.

---

## 4. Workflow Diagram
The following Mermaid diagram maps the progression of a content revision request:

```mermaid
graph TD
    A[Identify Content Update Need] -->|Student Feedback / AI Review / Curricular Update| B[Create Revision Request]
    B --> C[Generate Proposed Change Schema]
    C --> D[Run Visual & Schema Diff Engine]
    
    D --> E[Place in Review Queue]
    E --> F[Reviewer Inspects Diff]
    
    F --> G{Automated Validation Passes?}
    G -->|No| H[Flag Validation Errors & Return to Creator]
    G -->|Yes| I{Reviewer Decision}
    
    H --> B
    
    I -->|Reject| J[Mark Revision 'Rejected' & Log Reason]
    I -->|Approve| K[Mark Revision 'Approved']
    
    K --> L[Generate Semantic Version Increment]
    L --> M[Perform Atomic Database Merge]
    M --> N[Sync Active Reference Pointer]
    
    N --> O[Invalidate Downstream Caches Redis/CDN]
    O --> P[Create Audit Log and Close Request]
    J --> P
```

---

## 5. Examples and Schemas

### 5.1 Revision Request Object
Below is the schema representing a proposed revision request. It maintains pointers to the source content and tracks the fields being updated.

```json
{
  "revision_id": "rev_req_xyz_77610",
  "content_id": "quiz_math_trig_009",
  "base_version": "1.2.0",
  "proposed_version": "1.3.0",
  "status": "in-review",
  "source": "STUDENT_FEEDBACK_FLAG",
  "metadata": {
    "reporter_id": "usr_stu_110992",
    "feedback_ticket": "tkt_err_99018",
    "reason_category": "FACTUAL_ERROR",
    "details": "The value of sin(90) in option B was stated as 0 instead of 1."
  },
  "changes": {
    "options": [
      {
        "id": "opt_a",
        "value": "0.5",
        "is_correct": false
      },
      {
        "id": "opt_b",
        "value": "1.0",
        "is_correct": true
      },
      {
        "id": "opt_c",
        "value": "0.0",
        "is_correct": false
      },
      {
        "id": "opt_d",
        "value": "-1.0",
        "is_correct": false
      }
    ],
    "explanation": "By trigonometric definition, sin(90 degrees) is equal to 1.0. Corrected option B from 0.0 to 1.0."
  }
}
```

### 5.2 Content Diff Output (Delta Schema)
The review tool uses a standard JSON diff format (based on RFC 6902 JSON Patch) to render modifications to reviewers.

```json
[
  {
    "op": "replace",
    "path": "/options/1/value",
    "value": "1.0"
  },
  {
    "op": "replace",
    "path": "/options/2/value",
    "value": "0.0"
  },
  {
    "op": "replace",
    "path": "/explanation",
    "value": "By trigonometric definition, sin(90 degrees) is equal to 1.0. Corrected option B from 0.0 to 1.0."
  }
]
```

### 5.3 Database Version History State
This block demonstrates how version progression is recorded in the content repository's master record.

```json
{
  "content_id": "quiz_math_trig_009",
  "current_version": "1.3.0",
  "versions": [
    {
      "version": "1.0.0",
      "released_at": "2025-09-01T08:00:00Z",
      "author": "usr_agt_math_quizzer",
      "is_active": false
    },
    {
      "version": "1.2.0",
      "released_at": "2026-02-12T10:30:00Z",
      "author": "usr_adm_449012",
      "is_active": false
    },
    {
      "version": "1.3.0",
      "released_at": "2026-07-10T14:25:34Z",
      "author": "usr_adm_884920",
      "is_active": true
    }
  ]
}
```

---

## 6. Best Practices
1.  **Semantic Content Versioning**: Adopt strict semantic versioning rules:
    *   **Patch (`x.x.y`)**: Minor typographical corrections, formatting adjustments, or clarity improvements.
    *   **Minor (`x.y.0`)**: Changes to options, alterations to explanation logic, or updating learning metadata.
    *   **Major (`y.0.0`)**: Changes to the core question statement, shifting target grades, or swapping the underlying concept.
2.  **Schema Consistency Checks**: Prior to merging any revision, run validators to verify that the output conforms exactly to the database schema for the specific content type (e.g. Quiz MCQ schema vs Study Material RichText schema).
3.  **Human-in-the-Loop Thresholds**: Automate approval for low-risk patch revisions (e.g., spelling fixes identified with >95% confidence by SpellChecker agents), but require human verification for minor and major version increments.
4.  **Preserve Historical References**: Keep older content versions stored in the database. Analytical tables tracking student historical answers must reference the exact version ID (`content_id:version_id`) they took, not the generic parent `content_id`.
5.  **Graceful Deprecation**: When a major version change is released, allow open student test sessions that are using the older version to complete their session before invalidating the reference.

---

## 7. Future Enhancements
*   **LLM Auto-Correction Engine**: Feed flagged user complaints into a fine-tuned correction agent that drafts the `RevisionRequest` JSON automatically.
*   **Visual Side-by-Side Diffing**: Render side-by-side markdown comparison screens in the Admin Dashboard, highlighting changes in math syntax (LaTeX) and images.
*   **Regression Impact Mapping**: Highlight which downstream modules, exams, or lesson plans rely on the revised content object.

---

## 8. Common Mistakes
*   **Direct DB Updates**: Modifying a published content record directly in the DB instead of submitting a revision request, causing downstream cache inconsistencies and breaking analytics.
*   **Schema Modification in Content Patches**: Changing field structures (e.g., changing an options list to a plain text string) during a content edit, resulting in API deserialization failures in legacy client builds.
*   **Neglecting CDN/Redis Cache Invalidation**: Updating database records but failing to trigger cache invalidation keys, leading to students seeing mixed versions of content.

---

## 9. References
*   [Content Lifecycle Workflow](../workflow.md)
*   [API Request Format Standards](../api/request-format.md)
*   [ID Conventions](../api/id-conventions.md)
*   [Audit Log Specifications](audit-log.md)
