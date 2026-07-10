# Future Governance Policies and Roadmap Workflows

This document outlines the conceptual designs, future governance policies, operational frameworks, and architecture patterns for system features designated for Phases 3 through 6 of Padhaku-Core.

---

## 1. Overview
As the Padhaku ecosystem scales from basic K-12 and university materials (Phases 1-2) to competitive exams (JEE/NEET), daily government prep curation, adaptive learning graphs, and offline synchronization, the core governance structures must adapt. The workflows defined here represent the forward-looking policies required to govern these highly dynamic features.

---

## 2. Purpose
The purpose of the Future Workflows document is to:
- **Provide Architectural Direction**: Set standards for incoming developers and subagents before implementation begins.
- **Maintain Consistency**: Ensure new features (such as current affairs or adaptive learning graphs) reuse core components and validation hooks.
- **Secure Advanced Integrations**: Establish governance policies for mobile offline replication, smart notifications, and multi-agent systems.

---

## 3. Scope
This document covers the architectural and operational workflows for:
- Phase 3: Competitive Exams (JEE, NEET, GATE) formulas and calibration.
- Phase 4: Government Exams daily current affairs curation.
- Phase 5: Adaptive Testing Graphs and AI Tutoring engine.
- Phase 6: Mobile and Offline local database synchronization.

---

## 4. Integrated Future Workflows Diagram
The following Mermaid diagram maps how these future workflows plug into Padhaku-Core's existing validation infrastructure:

```mermaid
flowchart TD
    subgraph Phase 4: Current Affairs
        A[News API/Scraper] --> B[Current Affairs Agent]
        B -->|Summarized Draft| C[Curation & Culling]
    end

    subgraph Phase 3: Competitive Exams
        D[Advanced Question Generator] -->|Complex formulas| E[LaTeX MathJax Compiler]
    end

    subgraph Core Validation Pipeline
        C & E --> F{Content Validator & QA Check}
        F -->|Pass| G[Admin Review & Signoff]
    end

    subgraph Phase 5: Adaptive Learning Graph
        G -->|Publish| H[(Core Knowledge Base)]
        I[Student Actions/Answers] -->|Telemetry| J[Cognitive Graph Updater]
        H & J --> K[Adaptive Quiz Engine]
        K -->|Custom MCQ Selection| L[Student Mobile App]
    end

    subgraph Phase 6: Mobile Sync
        L -->|Offline Work/Cached Answers| M{Replication Broker}
        M -->|Conflict Check / HMAC Verify| N[(Core DB Sync)]
    end
```

---

## 5. Conceptual Designs and Concrete Scenarios

### 5.1 Daily Current Affairs Curation Workflow (Phase 4)
The current affairs pipeline operates as a daily automated magazine generator.
- **Workflow Scenario**:
  1. **Scraping**: At 04:00 AM UTC daily, the **Current Affairs Agent** scrapes verified news portals (e.g., Press Information Bureau, major national newspapers).
  2. **Summarization**: The agent condenses long articles into 100-word daily summaries and generates 3 relevant MCQs per summary.
  3. **Verification**: The agent verifies facts using cross-model validation (Gemini criticizing Hermes output).
  4. **Signoff**: The daily batch is sent to the **Moderator Review Queue** with high priority. A moderator reviews the summaries, clicks approve, and compiles the daily "Padhaku Magazine".
  5. **Alert**: The **Notification Agent** sends push alerts to UPSC aspirants with deep-links: `padhaku://materials/m-daily-news-2026-07-10`.

- **Current Affairs JSON Schema Example**:
```json
{
  "magazine_id": "mag-2026-07-10",
  "publish_date": "2026-07-10",
  "category": "National Events",
  "articles": [
    {
      "title": "ISRO Launches Aditya-L1 Solar Mission",
      "summary": "The Indian Space Research Organisation (ISRO) successfully launched its first solar mission, Aditya-L1, aimed at studying the Sun's outermost layers (corona and chromosphere). The spacecraft is placed in a halo orbit around the Lagrange point 1 (L1) of the Sun-Earth system.",
      "reference_sources": ["pib.gov.in", "isro.gov.in"],
      "related_quiz_questions": [
        "q-aditya-101",
        "q-aditya-102"
      ]
    }
  ]
}
```

---

### 5.2 Adaptive Learning Graph Updates (Phase 5)
Adaptive testing graphs evaluate a student's cognitive map in real-time, dynamically serving questions that challenge them at their boundary of learning.
- **Workflow Scenario**:
  1. A student solves a MCQ on **Integration by Parts** in JEE Prep.
  2. The student answers incorrectly and fails to apply the $uv$ integration formula.
  3. The **Cognitive Graph Updater** processes this telemetry event, reducing the student's mastery score on node `calculus.integration.by_parts` from `0.65` to `0.45` and flags the child node `calculus.limits` as a prerequisite bottleneck.
  4. The **Adaptive Quiz Engine** dynamically shifts the next question to a foundational limit evaluation question rather than another complex integration question.
  5. Once the student master limits, the engine re-introduces basic integration.

- **Student Learning Graph Telemetry Schema**:
```json
{
  "student_id": "u-stud-88291",
  "subject": "Mathematics",
  "skill_matrix": {
    "calculus.limits": { "mastery": 0.82, "confidence": 0.90 },
    "calculus.derivatives": { "mastery": 0.70, "confidence": 0.85 },
    "calculus.integration.basic": { "mastery": 0.58, "confidence": 0.75 },
    "calculus.integration.by_parts": { "mastery": 0.45, "confidence": 0.60 }
  },
  "bottlenecks": ["calculus.integration.by_parts"],
  "last_telemetry_event": {
    "question_id": "q-calc-byparts-982",
    "is_correct": false,
    "time_spent_seconds": 182
  }
}
```

---

### 5.3 Offline Synchronization and Replication Broker (Phase 6)
To support students in remote regions with spotty internet connectivity, the Padhaku Mobile client caches quizzes and documents.
- **Sync Protocol Workflow**:
  - The mobile client uses an embedded SQLite database that mirrors a partition of the SQLite/PostgreSQL server schema.
  - When offline, student quiz completions are written to local logs with cryptographically signed sequence IDs.
  - Upon reconnecting, the client triggers the `Replication Broker` via `POST /api/v1/sync`.
  - The broker verifies the client signature (HMAC-SHA256) to prevent injection of faked streak/quiz logs.
  - The broker merges records using a **Last-Write-Wins (LWW) CRDT** model for study notes bookmarks, and a **Strict Accumulator** model for streaks and quiz results.

---

## 6. Best Practices
- **Decoupled Curation**: Keep the daily news scraping completely separated from core product libraries to ensure that API updates in news websites do not block core quiz generators.
- **Strict LaTeX Compliance for High-Stakes Exams**: All competitive exam formulas must be compiled and rendered using MathJax/KaTeX inside the CI environment. If the build breaks rendering, the question is discarded.
- **Zero-Trust Syncing**: Never trust client-side score calculations. The client should only upload raw quiz response sequences, and the server must calculate final scores and streaks.
- **Limit Learning Graph Complexity**: Keep cognitive nodes hierarchical (e.g., maximum depth of 4 layers) to avoid expensive graph traversal loops during real-time test generation.

---

## 7. Future Enhancements
- **Multi-Source News Cross-Verification**: Implement semantic searching across global news repositories to auto-generate timelines and tag conflicting reports.
- **Automated Proof Validation**: Interface GATE chemistry/physics questions with numerical simulations (such as MATLAB/Octave API hooks) to verify output variables.
- **Graph Neural Network (GNN) Tutoring**: Train small graph models to predict when a student is likely to suffer from study burnout and proactively offer easier streak-saver quizzes.

---

## 8. Common Mistakes to Avoid
- **Bypassing Review for News**: Auto-publishing daily news alerts directly from scrapers without human signoff, leading to spelling errors or source biases.
- **Client-Side Verification**: Relying on mobile client notifications or score calculations, leaving the system vulnerable to game-cheating API intercepts.
- **Overcomplicating Prerequisite Graphs**: Creating circular loops in cognitive skill maps (e.g., A requires B, B requires C, C requires A), stalling the adaptive generator.
- **Conflating Offline Sync Logs**: Merging data without sequence verification, which can lead to overlapping quiz completion records and distorted analytics.

---

## 9. References
- [Product & Engineering Roadmap](../roadmap.md)
- [Product Vision & Ecosystem Strategy](../vision.md)
- [Architecture Decision Records (ADRs)](../decisions/README.md)
