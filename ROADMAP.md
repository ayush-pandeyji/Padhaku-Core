# Padhaku-Core Product & Engineering Roadmap

This document outlines the master timeline, architectural milestones, and product phases for **Padhaku-Core**, the central AI platform powering the Padhaku Education Ecosystem.

For the implementation details of individual phases, see the [phased product roadmap](file:///a:/GitHub/Padhaku-Core/docs/roadmap.md).

---

## Roadmap Overview

```
 ┌──────────────┐      ┌──────────────┐      ┌──────────────┐
 │   Phase 1    │ ───> │   Phase 2    │ ───> │   Phase 3    │
 │  Foundation  │      │  Automation  │      │ Competitive  │
 │ (Q3-Q4 2025) │      │ (Q1-Q2 2026) │      │ (Q3-Q4 2026) │
 └──────────────┘      └──────────────┘      └──────────────┘
                                                    │
                                                    ▼
 ┌──────────────┐      ┌──────────────┐      ┌──────────────┐
 │   Phase 6    │ <─── │   Phase 5    │ <─── │   Phase 4    │
 │ Mobile/Sync  │      │   AI Tutor   │      │  Government  │
 │ (Q1-Q2 2028) │      │ (Q3-Q4 2027) │      │ (Q1-Q2 2027) │
 └──────────────┘      └──────────────┘      └──────────────┘
```

---

## Phased Release Schedule

### Phase 1: Core Foundation & Standards (Q3-Q4 2025)
* **Objective**: Establish the architecture design patterns, schemas, prompts, and CI/CD foundations.
* **Milestones**:
  - [x] Repository layout audit and enterprise directory design.
  - [x] Creation of JSON schemas for Quiz, Notes, and Assignments.
  - [x] Standardizing prompt validation rules.
* **Status**: Completed.

### Phase 2: Pipeline Automation & Verification (Q1-Q2 2026)
* **Objective**: Automate content verification, duplicate detection, and review orchestration.
* **Milestones**:
  - [x] Define schemas for Content Validator and Duplicate Checker agents.
  - [ ] Implement Hono middleware for JWT verification and rate limiting.
  - [ ] Create database bindings for Cloudflare D1 migrations.
* **Status**: In Progress.

### Phase 3: Competitive Exams Support (Q3-Q4 2026)
* **Objective**: Support high-difficulty exams (JEE, NEET, GATE) requiring LaTeX and scientific calculations.
* **Milestones**:
  - [ ] Define schemas for mathematical formulas and LaTeX validation.
  - [ ] Configure Quiz Agent for advanced multi-part question structures.
  - [ ] Setup math-specific validation rules.
* **Status**: Planned.

### Phase 4: Government & Current Affairs Integration (Q1-Q2 2027)
* **Objective**: Real-time current affairs curation, daily DPPs, and educational magazines.
* **Milestones**:
  - [ ] Define Current Affairs Agent data ingestion pipeline.
  - [ ] Design Magazine Agent compilation schemas.
  - [ ] Setup cron-trigger configurations in `wrangler.toml` for daily runs.
* **Status**: Planned.

### Phase 5: Personalized Learning & AI Tutor (Q3-Q4 2027)
* **Objective**: Student learning graph modeling, diagnostic assessments, and adaptive learning paths.
* **Milestones**:
  - [ ] Outline student cognitive profile schemas.
  - [ ] Design recommendation engine scoring model.
  - [ ] Setup conversational agent state management bindings.
* **Status**: Planned.

### Phase 6: Mobile Sync & Offline Capabilities (Q1-Q2 2028)
* **Objective**: Payload size optimizations and offline-first delta synchronization protocols.
* **Milestones**:
  - [ ] Define delta sync endpoint contracts.
  - [ ] Design offline caching schemas for client applications.
  - [ ] Establish low-bandwidth media delivery guidelines.
* **Status**: Planned.

---

## Governance & Updates
The roadmap is reviewed at the beginning of each quarter by the Architecture and Product committees. Adjustments are committed to this repository and tracked in the changelog.
