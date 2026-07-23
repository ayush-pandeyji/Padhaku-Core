# Universal Content Management System (CMS) Architecture — Padhaku-Core

This document details the universal, polymorphic content architecture, versioning mechanisms, state machine workflows, and search indexing engine powering **Padhaku-Core**.

---

## 1. Overview

Padhaku-Core provides **ONE unified, highly extensible content engine** powering diverse educational portals across the Padhaku ecosystem (Padhaku Portal, Padhaku Juniors, GATE, JEE, Government Exams, Mobile Apps).

Instead of creating separate engines for notes, assignments, DPPs, or magazines, the Universal CMS handles all 10 supported content types through a single polymorphic content model with metadata extensions, version tracking, editorial workflows, and relationship graphs:

```
                            ┌───────────────────────────┐
                            │    Client / Portal Request│
                            └─────────────┬─────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                            Universal CMS Router (/v1/content/*)                      │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  POST /content             GET /content                GET /content/:id              │
│  PUT /content/:id          DELETE /content/:id         GET /content/search           │
│  POST /content/:id/publish POST /content/:id/review    POST /content/:id/archive     │
└─────────────────────────────────────────┬────────────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                          Content Business & Workflow Service                         │
│  - State Machine: Draft ──► In Review ──► Published ──► Archived                     │
│  - Automated Versioning & Audit History Logging                                      │
│  - Tagging, AI Metadata, & Relationship Graph Management                              │
│  - Soft Deletion & Scheduled Publishing Windows                                      │
└─────────────────────────────────────────┬────────────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                              D1 Data Layer (Repositories)                            │
│  - content_items: Polymorphic content storage (Notes, Assignments, Quizzes, DPPs...)│
│  - content_versions: Historical snapshot versions and rollback log                   │
│  - content_relationships: Graph mapping related / prerequisite content               │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Supported Content Types & Enum

| Content Type Enum | Educational Resource Name | Typical Content Payload / Usage |
|---|---|---|
| `note` | Subject Notes | Markdown/HTML lecture notes & unit summaries |
| `assignment` | Academic Assignments | Homework tasks, submission rules & attachment references |
| `quiz` | Quizzes & Assessments | Quiz question manifests & practice assessments |
| `question_bank` | Question Banks | Subject question sets & solution keys |
| `dpp` | Daily Practice Problems | Daily practice problem sheets & exercise sets |
| `current_affairs` | Current Affairs News | Daily news feeds, current events & editorial analysis |
| `magazine` | Educational Magazine | Monthly PDF magazine editions & articles |
| `pyq` | Previous Year Questions | Solved past exam question papers |
| `announcement` | Platform Announcements | Platform alerts, schedule changes & news |
| `study_resource` | Study Resources | Formula cheatsheets, mind maps & reference guides |

---

## 3. Workflow State Machine & Lifecycle

```
    ┌───────────────┐           submitForReview()          ┌───────────────┐
    │     Draft     │ ───────────────────────────────────► │   In Review   │
    └───────┬───────┘                                      └───────┬───────┘
            │                                                      │
            │                  publishContent()                    │
            └──────────────────────────────────────────────────────┘
                                    │
                                    ▼
                            ┌───────────────┐
                            │   Published   │
                            └───────┬───────┘
                                    │
                                    │  archiveContent()
                                    ▼
                            ┌───────────────┐
                            │   Archived    │
                            └───────────────┘
```

---

## 4. API Endpoints Reference

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/v1/content` | Bearer JWT | Creates a new content item in `draft` state |
| `GET` | `/v1/content` | Optional | Queries content list with `contentType`, `status`, `subjectId`, `platformId`, pagination |
| `GET` | `/v1/content/search` | Optional | Search content by keyword query `q`, type, tags with relevance filtering |
| `GET` | `/v1/content/:id` | Optional | Retrieves single content item with version history & relationships |
| `PUT` | `/v1/content/:id` | Bearer JWT | Updates content item details (automatically increments version & logs snapshot) |
| `DELETE` | `/v1/content/:id` | Bearer JWT | Soft deletes content item (`deleted_at = now()`) |
| `POST` | `/v1/content/:id/publish` | Bearer JWT | Transitions status to `published` (`published_at = now()`) |
| `POST` | `/v1/content/:id/review` | Bearer JWT | Transitions status to `in_review` for editorial review |
| `POST` | `/v1/content/:id/archive` | Bearer JWT | Transitions status to `archived` |
