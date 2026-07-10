# Educational API Contracts Specification

This document defines the REST API contracts, routes, query parameters, request structures, and response schemas for all educational resources in the Padhaku Ecosystem.

---

## 1. Overview
The Educational APIs are the primary interfaces supporting the Portal, Juniors, and Mobile client applications. They handle reading, attempting, and searching academic content.

## 2. Purpose
To serve as the single source of truth for student/faculty resources: Quiz, Assignments, Notes, DPP, Current Affairs, Magazine, Notifications, Leaderboard, Analytics, Users, Search, Recommendations, Review Queue, and Publishing.

## 3. Scope
Governs all public and secure educational routes under `/v1/`.

---

## 4. REST Contracts Dictionary

### 4.1 Quiz Contract
*   **Purpose**: Fetch details of a single quiz.
*   **Endpoint**: `/v1/quizzes/:id`
*   **Method**: `GET`
*   **Authentication Required**: Yes (JWT)
*   **Request Structure**: Empty body.
*   **Response Structure**:
    ```json
    {
      "id": "q_01HGP281W4",
      "title": "RLC Circuits Quiz",
      "difficulty": "MEDIUM",
      "questions": [
        {
          "question_text": "Calculate resonance frequency given $L=10\\text{mH}$, $C=10\\mu\\text{F}$.",
          "options": ["159.15 Hz", "15.91 Hz", "1.59 Hz", "1591.54 Hz"],
          "correct_option_index": 0
        }
      ]
    }
    ```
*   **Validation Rules**: `:id` must be a valid, prefix-bound ULID matching `^q_[0-9A-Z]{26}$`.
*   **Possible Errors**: `404 Not Found` (Quiz missing), `401 Unauthorized`.
*   **Related APIs**: `POST /v1/quizzes` (Drafting).

### 4.2 Assignments Contract
*   **Purpose**: Retrieve homework assignment description.
*   **Endpoint**: `/v1/assignments/:id`
*   **Method**: `GET`
*   **Authentication Required**: Yes (JWT)
*   **Request Structure**: Empty body.
*   **Response Structure**:
    ```json
    {
      "id": "asg_01HGP281W4",
      "title": "Mesh Analysis Homework",
      "max_marks": 50,
      "rubrics": [
        { "criteria": "Equations setup", "max_points": 20 },
        { "criteria": "Math accuracy", "max_points": 30 }
      ]
    }
    ```
*   **Validation Rules**: `:id` must match `^asg_[0-9A-Z]{26}$`.
*   **Possible Errors**: `404 Not Found`, `401 Unauthorized`.
*   **Related APIs**: `POST /v1/submissions`.

### 4.3 Notes Contract
*   **Purpose**: Fetch conceptual study summaries.
*   **Endpoint**: `/v1/notes/:id`
*   **Method**: `GET`
*   **Authentication Required**: Yes (JWT)
*   **Response Structure**: JSON containing concepts list and solved examples.

### 4.4 DPP (Daily Practice Problems) Contract
*   **Endpoint**: `/v1/dpp/:id` | **Method**: `GET` | **Auth**: Yes
*   **Response Structure**: List of 5 structured questions split by difficulty.

### 4.5 Current Affairs Contract
*   **Endpoint**: `/v1/current-affairs` | **Method**: `GET` | **Auth**: Yes
*   **Response Structure**: Filterable feed of news digests mapped to syllabus codes.

### 4.6 Magazine Contract
*   **Endpoint**: `/v1/magazines/:id` | **Method**: `GET` | **Auth**: Yes
*   **Response Structure**: Compilations referencing monthly news indices.

### 4.7 Notifications Contract
*   **Endpoint**: `/v1/notifications` | **Method**: `GET` | **Auth**: Yes
*   **Response Structure**: Alerts containing deep-link target paths (e.g. `padhaku://quizzes/:id`).

### 4.8 Leaderboard Contract
*   **Endpoint**: `/v1/leaderboards` | **Method**: `GET` | **Auth**: Yes
*   **Response Structure**: Ranks, weekly XP points, and streak counts.

### 4.9 Analytics Contract
*   **Endpoint**: `/v1/analytics/engagement` | **Method**: `POST` | **Auth**: Yes
*   **Response Structure**: Telemetry logs acknowledgment.

### 4.10 Users Contract
*   **Endpoint**: `/v1/users/:id` | **Method**: `GET` | **Auth**: Yes
*   **Response Structure**: Standard student profile schema matching user details.

### 4.11 Search Contract
*   **Endpoint**: `/v1/search` | **Method**: `GET` | **Auth**: Yes
*   **Response Structure**: Text matches from indexed notes and quizzes.

### 4.12 Recommendations Contract
*   **Endpoint**: `/v1/recommendations` | **Method**: `GET` | **Auth**: Yes
*   **Response Structure**: Suggested reading topics and remedial quizzes.

### 4.13 Review Queue Contract
*   **Endpoint**: `/v1/reviews` | **Method**: `GET` | **Auth**: Yes (Reviewer Only)
*   **Response Structure**: Collection of drafted contents awaiting approval.

### 4.14 Publishing Contract
*   **Endpoint**: `/v1/publishing` | **Method**: `POST` | **Auth**: Yes (Admin Only)
*   **Response Structure**: Transition results mapping items to `PUBLISHED` state.

---

## 5. Examples

### Get Quiz Request Execution
*   **Route**: `GET /v1/quizzes/q_01HGP281W4`
*   **Headers**:
    ```
    Authorization: Bearer <JWT>
    X-Correlation-ID: req-b472851a-7b2c
    ```
*   **Response Payload**:
    ```json
    {
      "success": true,
      "data": {
        "id": "q_01HGP281W4",
        "title": "RLC Resonance Quiz",
        "subject": "EEE",
        "questions_count": 1
      },
      "error": null,
      "meta": {
        "timestamp": "2026-07-10T14:20:00Z",
        "correlation_id": "req-b472851a-7b2c"
      }
    }
    ```

---

## 6. Related Documents
*   [docs/api/request-format.md](file:///a:/GitHub/Padhaku-Core/docs/api/request-format.md): Headers guidelines.
*   [docs/api/id-conventions.md](file:///a:/GitHub/Padhaku-Core/docs/api/id-conventions.md): ULID mappings.
