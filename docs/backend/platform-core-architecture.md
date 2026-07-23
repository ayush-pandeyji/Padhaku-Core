# Platform Core & Multi-Tenant Architecture — Padhaku-Core

This document details the multi-tenant architecture, feature flag evaluation rules, organization management, and academic taxonomy structures powering **Padhaku-Core**.

---

## 1. Overview

Padhaku-Core is built as a **multi-tenant core backend** powering multiple educational products across the Padhaku ecosystem:
- **Padhaku Portal** (Higher Education Engineering & Tech Curricula)
- **Padhaku Juniors** (K-12 Foundation & School Boards)
- **Competitive Exam Portals** (JEE, NEET, GATE, CAT)
- **Government Exam Portals** (UPSC, SSC, Banking)
- **Placement & Career Portal** (Coding, Resume, Mock Interviews)
- **AI Tutor & Mobile Apps**

```
 ┌────────────────────────────────────────────────────────────────────────────────────────┐
 │                                   PADHAKU ECOSYSTEM                                   │
 ├──────────────┬───────────────┬────────────────┬──────────────┬───────────┬────────────┤
 │ Padhaku      │ Padhaku       │ Competitive    │ Government   │ Placement │ AI Tutor   │
 │ Portal       │ Juniors       │ Exam Portal    │ Exam Portal  │ Portal    │ Mobile App │
 └──────┬───────┴───────┬───────┴───────┬────────┴──────┬───────┴─────┬─────┴─────┬──────┘
        │               │               │               │             │           │
        └───────────────┴───────────────┼───────────────┴─────────────┴───────────┘
                                        │ (Multi-Tenant Isolation)
                                        ▼
 ┌────────────────────────────────────────────────────────────────────────────────────────┐
 │                             PLATFORM CORE SERVICE                                      │
 ├──────────────────────────────────────┬─────────────────────────────────────────────────┤
 │     Platform & Settings Management   │       Feature Flags Engine (Dynamic Features)    │
 ├──────────────────────────────────────┼─────────────────────────────────────────────────┤
 │     Organization Management          │       Academic Taxonomy Engine                  │
 └──────────────────────────────────────┴─────────────────────────────────────────────────┘
```

---

## 2. Dynamic Feature Flags Engine

Feature flags control dynamic module enablement per tenant or globally across the system:

| Flag Key | Description | Default Status |
|---|---|---|
| `quiz` | Quiz & Practice Assessment Engine | **Enabled (1)** |
| `assignments` | Academic Assignments Module | **Enabled (1)** |
| `notes` | Subject Notes & PDFs | **Enabled (1)** |
| `current_affairs` | Daily Current Affairs News Feed | **Enabled (1)** |
| `magazine` | Monthly Educational Magazine | **Enabled (1)** |
| `placement` | Placement & Career Portal | **Enabled (1)** |
| `ai_tutor` | Hermes AI Tutor & Chat Integration | **Enabled (1)** |
| `coding` | Interactive Coding Sandbox & Problems | **Enabled (1)** |
| `leaderboard` | Global & College Student Leaderboards | **Enabled (1)** |
| `gamification` | Badges, XP, and Daily Streaks | **Enabled (1)** |
| `community` | Peer Q&A and Student Community Forum | **Enabled (1)** |

---

## 3. Academic Taxonomy Structure

The academic domain model provides standardized 6-tier institutional mapping:

```
Universities (AKTU, VTU, CBSE)
  └── Colleges (JSS, IET, AKGEC)
        └── Departments (Computer Science, Mechanical)
              └── Branches (B.Tech CSE, B.Tech AI)
                    └── Semesters (Semester 1, Semester 2)
                          └── Subjects (Data Structures, Operating Systems)
```

---

## 4. API Endpoints Reference

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `GET` | `/v1/platform/platforms` | No | Retrieves all active platform tenants |
| `POST` | `/v1/platform/platforms` | Bearer JWT (`admin`) | Creates a new platform tenant |
| `PUT` | `/v1/platform/platforms/:id` | Bearer JWT (`admin`) | Updates platform metadata & status |
| `DELETE` | `/v1/platform/platforms/:id` | Bearer JWT (`admin`) | Deactivates a platform tenant |
| `GET` | `/v1/platform/organizations` | No | Retrieves organizations list |
| `GET` | `/v1/platform/universities` | No | Retrieves degree universities and boards |
| `GET` | `/v1/platform/colleges` | No | Retrieves colleges (optional `universityId`) |
| `GET` | `/v1/platform/branches` | No | Retrieves academic branches / specializations |
| `GET` | `/v1/platform/semesters` | No | Retrieves semesters (optional `branchId`) |
| `GET` | `/v1/platform/subjects` | No | Retrieves subjects (optional `semesterId`) |
| `GET` | `/v1/platform/feature-flags` | No | Evaluates active feature flags (optional `platformId`) |
| `PUT` | `/v1/platform/feature-flags` | Bearer JWT (`admin`) | Bulk updates feature flag states |
