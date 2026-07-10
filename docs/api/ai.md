# AI Agent API Contracts Specification

This document defines the REST API contracts, endpoints, input parameters, and output structures utilized by AI Agents in the Padhaku Ecosystem.

---

## 1. Overview
The AI APIs are secure endpoints optimized for high-volume transactions. They connect background generative agents, validator loops, scheduler triggers, and reviewer queue pipelines.

## 2. Purpose
To specify standard contracts for: Generate Quiz, Generate Assignment, Generate Notes, Generate Current Affairs, Validate Content, Duplicate Check, Review Submission, Publish Content, Analytics Update, and Scheduler Trigger.

## 3. Scope
Governs all secure backend routes under `/v1/ai/`.

---

## 4. AI Endpoint Contracts

### 4.1 Generate Quiz
*   **Purpose**: Trigger the `quiz-agent` to generate mock questions.
*   **Endpoint**: `/v1/ai/generate/quiz`
*   **Method**: `POST`
*   **Authentication Required**: Yes (API Key)
*   **Request Structure**:
    ```json
    {
      "subject": "Discrete Mathematics",
      "chapter": "Graph Theory",
      "difficulty": "HARD",
      "count": 5
    }
    ```
*   **Response Structure**:
    ```json
    {
      "task_id": "tsk_01HGP281W4",
      "status": "QUEUED"
    }
    ```
*   **Validation Rules**: `count` must fall in range [1, 50].

### 4.2 Generate Assignment
*   **Endpoint**: `/v1/ai/generate/assignment` | **Method**: `POST` | **Auth**: API Key
*   **Request Parameters**: `subject`, `topic`, `max_marks`.

### 4.3 Generate Notes
*   **Endpoint**: `/v1/ai/generate/notes` | **Method**: `POST` | **Auth**: API Key
*   **Request Parameters**: `subject`, `chapter`, `difficulty`.

### 4.4 Generate Current Affairs
*   **Endpoint**: `/v1/ai/generate/current-affairs` | **Method**: `POST` | **Auth**: API Key
*   **Request Parameters**: `raw_source_url`, `importance_rating`.

### 4.5 Validate Content
*   **Endpoint**: `/v1/ai/validate` | **Method**: `POST` | **Auth**: API Key
*   **Request Parameters**: `content_payload`, `target_schema_ref`.
*   **Response Structure**: Validation metrics detailing LaTeX status and schema errors.

### 4.6 Duplicate Check
*   **Endpoint**: `/v1/ai/duplicate-check` | **Method**: `POST` | **Auth**: API Key
*   **Request Parameters**: `content_text`.
*   **Response Structure**: Cosine vector similarity scores and matched resource IDs.

### 4.7 Review Submission
*   **Endpoint**: `/v1/ai/reviews/:id/decision` | **Method**: `POST` | **Auth**: API Key
*   **Request Parameters**: `decision` (`APPROVED`, `REJECTED`, `REVISION_REQUIRED`), `comments`.

### 4.8 Publish Content
*   **Endpoint**: `/v1/ai/publish` | **Method**: `POST` | **Auth**: API Key
*   **Request Parameters**: `resource_id`, `target_platforms` array.

### 4.9 Analytics Update
*   **Endpoint**: `/v1/ai/analytics/aggregation` | **Method**: `POST` | **Auth**: API Key
*   **Request Parameters**: `event_type`, `aggregate_period` (e.g. `DAILY`).

### 4.10 Scheduler Trigger
*   **Endpoint**: `/v1/ai/scheduler/trigger` | **Method**: `POST` | **Auth**: API Key
*   **Request Parameters**: `job_name` (e.g. `compile_monthly_magazine`), `run_type` (`IMMEDIATE`, `SCHEDULED`).

---

## 5. Examples

### Generate Quiz Request Execution
*   **Request URL**: `POST /v1/ai/generate/quiz`
*   **Headers**:
    ```
    X-API-Key: pk_live_38d98d281ab
    X-Correlation-ID: req-01HGP281W4
    ```
*   **Request Body**:
    ```json
    {
      "subject": "Electrical Engineering",
      "chapter": "Resonance",
      "difficulty": "MEDIUM",
      "count": 3
    }
    ```
*   **Response Body**:
    ```json
    {
      "success": true,
      "data": {
        "task_id": "tsk_01HGP281W4X3D19Z8R2E4",
        "status": "PROCESSING",
        "agent": "quiz-agent"
      },
      "error": null,
      "meta": {
        "timestamp": "2026-07-10T14:20:00Z",
        "correlation_id": "req-01HGP281W4"
      }
    }
    ```

---

## 6. Related Documents
*   [docs/api/authentication.md](file:///a:/GitHub/Padhaku-Core/docs/api/authentication.md): API Key security rules.
*   [docs/api/educational.md](file:///a:/GitHub/Padhaku-Core/docs/api/educational.md): Public endpoints.
