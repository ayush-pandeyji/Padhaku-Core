# Core Student Engine Architecture — Padhaku-Core

This document details the multi-tenant Core Student Engine, 19 modular subsystems, AI Assistant interface contracts, study planner algorithms, and gamification mechanics powering **Padhaku-Core**.

---

## 1. Overview

Padhaku-Core provides a **reusable, edge-native Core Student Engine** powering all student-facing educational platforms (Padhaku Portal, Padhaku Juniors, GATE, JEE, NEET, UPSC, Government Exams, Mobile Apps).

The Student Engine is structured across 19 modular subsystems that cleanly aggregate learning materials, assessment results, assignment status, study planner calendars, gamification streaks, and search indexes without tight coupling:

```
                            ┌───────────────────────────┐
                            │    Client / Portal Request│
                            └─────────────┬─────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                           Student Router (/v1/student/*)                             │
├──────────────────────────────────────────────────────────────────────────────────────┤
│  GET /profile               PUT /profile               GET /academic                 │
│  PUT /academic              GET /dashboard             GET /library                  │
│  GET /assignments           GET /assessments           GET /question-bank            │
│  GET /bookmarks             POST /bookmarks            GET /planner                  │
│  POST /planner              GET /analytics             GET /gamification             │
│  GET /certificates          GET /notifications         GET /calendar                 │
│  GET /search                GET /downloads             POST /ai-assistant/doubt      │
│  GET /activity-timeline     GET /settings              PUT /settings                 │
└─────────────────────────────────────────┬────────────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                             Student Engine Subsystem Services                        │
│  - Profile & Academic Service (Personal info, preferences, profile completion %)     │
│  - Student Dashboard Service (Unified learning feed, tasks, streak, XP, stats)       │
│  - Study Library & Search Service (Cross-domain search across notes, DPPs, PYQs)     │
│  - Study Planner & Calendar Service (Goals, exam countdown, custom schedule)          │
│  - Gamification & Certificate Service (XP points, streaks, badges, verification)     │
│  - AI Assistant Interface Contracts (Ask doubt, summary, learning path ready)        │
└─────────────────────────────────────────┬────────────────────────────────────────────┘
                                          │
                                          ▼
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                              D1 Data Layer (Repositories)                            │
│  - student_profiles | student_academic_profiles | student_bookmarks                   │
│  - student_planner_goals | student_gamification | student_certificates                │
│  - student_notifications | student_activity_logs | student_settings                  │
│  - student_downloads                                                                 │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. 19 Core Subsystem Modules

| Module Number | Subsystem Name | Key Responsibility & Feature Set |
|---|---|---|
| **Module 1** | Student Profile | Personal details, photo reference link, languages, emergency contact, profile completion % |
| **Module 2** | Academic Profile | University, college, degree, branch, semester, batch, enrollment number |
| **Module 3** | Student Dashboard | Aggregated feed (upcoming tasks, streak, XP, study hours, stats) |
| **Module 4** | Study Library | Unified view for notes, DPPs, PYQs, magazines, favorites |
| **Module 5** | Assignment Center | Student assignment list, due dates, submission status |
| **Module 6** | Assessment Center | Practice tests, mock exams, daily challenges, attempt history |
| **Module 7** | Question Bank | Browse & practice questions with filters and PYQs |
| **Module 8** | Bookmarks | Save/unsave bookmarks across all resource types |
| **Module 9** | Study Planner | Study plans, exam countdowns, study goals, reminders |
| **Module 10** | Learning Analytics | Accuracy rate, weak/strong topic analysis, study hours, XP growth |
| **Module 11** | Gamification | XP points, badges, coins, level, global rank, daily streak |
| **Module 12** | Certificates | View & verify earned certificates |
| **Module 13** | Notifications | Student notification inbox and read status |
| **Module 14** | Calendar | Timed events, assignment deadlines, exam schedule |
| **Module 15** | Universal Search | Cross-domain search across notes, questions, PYQs |
| **Module 16** | Downloads | Offline download history and storage usage metrics |
| **Module 17** | AI Assistant | Future-ready AI Assistant interface contracts |
| **Module 18** | Activity Timeline | Audit trail of all student activities |
| **Module 19** | Student Settings | Theme, language, privacy, and notification settings |

---

## 3. Gamification Progression & Level Formula

- **Level Calculation**: Level $\text{Level} = \lfloor \frac{\text{XP}}{1000} \rfloor + 1$
- **Streak Increment**: Daily active logins automatically increment `streak_count` when recorded on consecutive UTC days.

---

## 4. API Endpoints Reference

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `GET` | `/v1/student/profile` | Bearer JWT | Retrieves student profile details |
| `PUT` | `/v1/student/profile` | Bearer JWT | Updates student profile & recalculates completion % |
| `GET` | `/v1/student/academic` | Bearer JWT | Retrieves student academic enrollment details |
| `PUT` | `/v1/student/academic` | Bearer JWT | Updates university, college, branch, semester mapping |
| `GET` | `/v1/student/dashboard` | Bearer JWT | Aggregated dashboard feed for student home view |
| `GET` | `/v1/student/library` | Bearer JWT | Fetches student study library bookmarks & materials |
| `GET` | `/v1/student/search` | Optional | Universal cross-domain search across notes, PYQs, questions |
| `GET` | `/v1/student/planner` | Bearer JWT | Lists student study goals & exam countdowns |
| `POST` | `/v1/student/planner` | Bearer JWT | Creates a new study planner goal |
| `GET` | `/v1/student/calendar` | Bearer JWT | Fetches calendar timeline events |
| `GET` | `/v1/student/bookmarks` | Bearer JWT | Lists saved student bookmarks |
| `POST` | `/v1/student/bookmarks` | Bearer JWT | Toggles bookmark status for a resource |
| `GET` | `/v1/student/gamification` | Bearer JWT | Fetches XP, coins, level, streak, and badges |
| `GET` | `/v1/student/certificates` | Bearer JWT | Lists earned student certificates |
| `GET` | `/v1/student/analytics` | Bearer JWT | Fetches student performance analytics summary |
| `GET` | `/v1/student/activity-timeline` | Bearer JWT | Audit trail log of student learning activities |
| `GET` | `/v1/student/downloads` | Bearer JWT | Offline download history tracking |
| `POST` | `/v1/student/ai-assistant/doubt` | Bearer JWT | AI Assistant doubt resolution interface contract |
| `GET` | `/v1/student/settings` | Bearer JWT | Retrieves student preferences & settings |
| `PUT` | `/v1/student/settings` | Bearer JWT | Updates theme, language, and privacy settings |
