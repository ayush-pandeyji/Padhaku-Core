# Enterprise Assessment Engine Architecture — Padhaku-Core

This document details the multi-tenant assessment engine, question versioning workflows, positive/negative/partial scoring algorithms, attempt session state machines, and analytics engines powering **Padhaku-Core**.

---

## 1. Overview

Padhaku-Core provides a **reusable, high-performance assessment engine** powering multiple educational platforms (Padhaku Portal, Padhaku Juniors, GATE, JEE, Government Exams, Mobile Apps).

Rather than building isolated quiz scripts, the Enterprise Assessment Engine handles all 10 assessment modules (Question Bank, Collections, Quiz Engine, Mock Tests, Assignments, Daily Challenge, Weekly Challenge, Live Exams, PYQs, Adaptive Tests) through modular domain services and specialized calculation engines:

```
                            ┌───────────────────────────┐
                            │    Client / Portal Request│
                            └─────────────┬─────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                         Assessment Router (/v1/assessment/*)                         │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  POST /questions           GET /questions             PUT /questions/:id             │
│  DELETE /questions/:id     POST /quizzes              GET /quizzes                   │
│  POST /attempts            GET /attempts              GET /results                   │
│  POST /daily-challenge     POST /mock-test            POST /question-bank/import     │
│  POST /question-bank/export                                                          │
└─────────────────────────────────────────┬────────────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                             Assessment Services & Engines                            │
│  - Question Service (Versioning, Review Workflows, JSON Import/Export)               │
│  - Quiz & Challenge Service (Daily Challenge & Full Mock Test Generators)            │
│  - Attempt Session Service (Auto-Save, Timer Tracking, Resume, Bookmarks)           │
│  - Scoring Engine (Positive, Negative, Partial, Bonus, Custom Marks)                │
│  - Analytics Engine (Accuracy, Speed, Topic Analysis, Percentile, Rank)             │
└─────────────────────────────────────────┬────────────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                              D1 Data Layer (Repositories)                            │
│  - quizzes | quiz_questions | question_options                                       │
│  - quiz_attempts | quiz_attempt_responses | quiz_results                            │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Supported Question Types & Scoring Rules

| Question Type Enum | Description | Scoring Logic |
|---|---|---|
| `single_choice` | Single Correct MCQ | Full marks if exact match; negative marks if wrong |
| `multiple_choice` | Multiple Correct MCQ | Partial marks for subset correct; negative marks if wrong choice selected |
| `true_false` | True / False Statement | Exact boolean match |
| `fill_blank` | Fill in the Blank | Case-insensitive normalized string match |
| `numerical` | Integer / Float Numerical | Exact value or tolerance range match |
| `subjective` | Long Text Answer | Manual teacher / AI grading queue |
| `file_upload` | Student Attachment | File reference storage |
| `diagram` | Interactive Diagram | Coordinate / Hotspot match |
| `coding` | Programming Problem | Unit test case evaluation |

---

## 3. Attempt Session & Response Auto-Save Loop

```
    ┌───────────────┐          startOrResumeAttempt()        ┌───────────────┐
    │     Start     │ ───────────────────────────────────► │  In Progress  │
    └───────────────┘                                      └───────┬───────┘
                                                                   │
                                           autoSaveResponse()      │
                                    ┌──────────────────────────────┤
                                    │ (auto-save answers/bookmarks)│
                                    ▼                              │
                           ┌─────────────────┐                     │
                           │ Saved State Log │                     │
                           └─────────────────┘                     │
                                                                   │ submitAndEvaluateAttempt()
                                                                   ▼
                                                           ┌───────────────┐
                                                           │   Submitted   │
                                                           └───────┬───────┘
                                                                   │
                                                                   ▼
                                                           ┌───────────────┐
                                                           │ Scorecard &   │
                                                           │   Analytics   │
                                                           └───────────────┘
```

---

## 4. API Endpoints Reference

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/v1/assessment/questions` | Teacher / Admin | Creates a new question in question bank |
| `GET` | `/v1/assessment/questions` | Optional | Queries questions with `subjectId`, `difficulty`, `type` filters |
| `PUT` | `/v1/assessment/questions/:id` | Teacher / Admin | Updates question details & increments version counter |
| `DELETE` | `/v1/assessment/questions/:id` | Teacher / Admin | Soft/hard deletes question |
| `POST` | `/v1/assessment/quizzes` | Teacher / Admin | Creates a new quiz or mock test manifest |
| `GET` | `/v1/assessment/quizzes` | Optional | Retrieves active quizzes list |
| `POST` | `/v1/assessment/attempts` | Bearer JWT | Starts a new attempt or auto-saves response session |
| `GET` | `/v1/assessment/attempts` | Bearer JWT | Retrieves student's active or past attempts |
| `GET` | `/v1/assessment/results` | Bearer JWT | Fetches detailed result scorecard & analytics breakdown |
| `POST` | `/v1/assessment/daily-challenge` | Bearer JWT | Generates / retrieves today's Daily Challenge assessment |
| `POST` | `/v1/assessment/mock-test` | Teacher / Admin | Assembles & generates Full Mock Test |
| `POST` | `/v1/assessment/question-bank/import` | Admin | Batch imports questions from JSON format |
| `POST` | `/v1/assessment/question-bank/export` | Admin | Exports question bank to JSON format |
