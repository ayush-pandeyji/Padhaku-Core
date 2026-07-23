# Enterprise Assignment Engine Architecture — Padhaku-Core

This document details the multi-tenant assignment engine, deadline policy enforcement, late submission penalty algorithms, rubric evaluation engines, and teacher feedback workflows powering **Padhaku-Core**.

---

## 1. Overview

Padhaku-Core provides a **reusable, enterprise assignment engine** powering multiple educational platforms (Padhaku Portal, Padhaku Juniors, Mobile Apps).

The engine supports all 6 assignment types (MCQ, Subjective, Mixed, File Upload, Programming, AI Generated) with rubric-based evaluation, draft response saving, deadline enforcement, late submission penalties, teacher feedback, student feedback, and historical version snapshots:

```
                            ┌───────────────────────────┐
                            │    Client / Portal Request│
                            └─────────────┬─────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                        Assignment Router (/v1/assignments/*)                         │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  POST /assignments                     GET /assignments                              │
│  PUT /assignments/:id                  DELETE /assignments/:id                       │
│  POST /assignments/:id/publish         POST /assignments/:id/submit                  │
│  GET /assignments/:id/submissions      POST /assignments/:id/evaluate                │
│  GET /assignments/:id/results                                                        │
└─────────────────────────────────────────┬────────────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                             Assignment Services & Engines                            │
│  - Assignment Lifecycle Service (Drafts, Scheduling, Versioning, Publish State)      │
│  - Submission Engine (Draft Saving, Attachment Storage Links, Deadline Policy)      │
│  - Evaluation & Rubric Engine (Auto/Manual Grading, Rubric Points, Teacher Comments)│
│  - Feedback Engine (Student Queries, Grade Appeals & Result Scorecards)             │
└─────────────────────────────────────────┬────────────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                              D1 Data Layer (Repositories)                            │
│  - assignments | assignment_rubrics                                                  │
│  - assignment_submissions | assignment_submission_rubric_scores                     │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Supported Assignment Types & Grading Mechanisms

| Type Enum | Description | Submission Payload | Grading Mechanism |
|---|---|---|---|
| `mcq` | Multiple Choice Assignment | JSON choice selections | Auto-Grading Engine |
| `subjective` | Long Form Subjective Homework | Markdown text / answers | Teacher Rubric Evaluation |
| `mixed` | Combined MCQ & Subjective | Mixed text & selections | Auto + Manual Rubric Evaluation |
| `file_upload` | Student Project Attachment | R2 Storage Asset Link | Manual Attachment Review |
| `programming` | Coding Assignment | Source code files | Unit Test Execution |
| `ai_generated` | Automated AI Problem Set | Structured responses | Auto / Teacher Review |

---

## 3. Deadline Policy & Late Submission Penalty Algorithm

When a student submits an assignment past the scheduled `dueAt` timestamp:

1. If `allowLateSubmission == false`: The submission engine rejects the request with a `DEADLINE_EXPIRED` validation error.
2. If `allowLateSubmission == true`: The submission is accepted, flagged with `isLate = true`, and evaluated.
3. During evaluation, if `latePenaltyPercentage > 0`:
   $$\text{Final Score} = \max\left(0, \text{Raw Score} - \text{Math.round}\left(\text{Raw Score} \times \frac{\text{latePenaltyPercentage}}{100}\right)\right)$$

---

## 4. API Endpoints Reference

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/v1/assignments` | Teacher / Admin | Creates a new assignment draft or manifest with rubrics |
| `GET` | `/v1/assignments` | Optional | Queries assignments with `subjectId`, `status` filters |
| `PUT` | `/v1/assignments/:id` | Teacher / Admin | Updates assignment details & increments version counter |
| `DELETE` | `/v1/assignments/:id` | Teacher / Admin | Soft/hard deletes assignment |
| `POST` | `/v1/assignments/:id/publish` | Teacher / Admin | Publishes assignment to students |
| `POST` | `/v1/assignments/:id/submit` | Student | Saves submission draft or performs final submission |
| `GET` | `/v1/assignments/:id/submissions` | Teacher / Admin | Lists all student submissions for an assignment |
| `POST` | `/v1/assignments/:id/evaluate` | Teacher / Admin | Evaluates & grades student submission with rubrics |
| `GET` | `/v1/assignments/:id/results` | Student / Teacher | Retrieves evaluated submission scorecard & feedback |
