# Product and Engineering Roadmap

This document outlines the phased roadmap and deliverables for **Padhaku-Core** across the ecosystem lifecycle.

---

## 1. Multi-Phase Delivery

```
 Phase 1          Phase 2          Phase 3          Phase 4          Phase 5
 Foundation  ──>  Automation  ──>  Competitive ──>  Government  ──>  AI Tutor
 (Q3-Q4 '25)      (Q1-Q2 '26)      (Q3-Q4 '26)      (Q1-Q2 '27)      (Q3-Q4 '27)
```

### Phase 1: Foundation and Repository Setup (Q3-Q4 2025)
- **Goal**: Initialize repository architecture, establish standard schemas, and build base prompt libraries.
- **Deliverables**:
  - Root configuration, CI workflows, and developer rules.
  - JSON schemas for questions, assignments, and notes.
  - Base prompts for K-12 (Juniors) and college (Portal).
- **Success Criteria**: Structure checks pass in CI, and all core schemas are verified.

### Phase 2: Assessment Platform & Pipeline Automation (Q1-Q2 2026)
- **Goal**: Implement the content pipeline workflow with automated validators and duplicate checkers.
- **Deliverables**:
  - Content Validator agent and Duplicate Checker agent logic.
  - Integration templates for Gemini and Hermes.
  - Review queue schema and database connector contracts.
- **Success Criteria**: Automated pipelines achieve >90% validation accuracy.

### Phase 3: Competitive Exams Expansion (Q3-Q4 2026)
- **Goal**: Support high-difficulty exams (JEE, NEET, GATE).
- **Deliverables**:
  - Formulas, LaTeX validation, and diagram parsing components.
  - Advanced difficulty calibration models in the Quiz Agent.
  - Engineering reference database in the Knowledge Base.
- **Success Criteria**: Support complex math/science equations with valid JSON structures.

### Phase 4: Government Exams Integration (Q1-Q2 2027)
- **Goal**: Implement daily current affairs parsing and curation pipelines.
- **Deliverables**:
  - Current Affairs Agent integrating with external news APIs.
  - Auto-magazine curation engine and notification triggers.
- **Success Criteria**: Daily current affairs ingestion runs within 30 minutes.

### Phase 5: Personalization and AI Tutor (Q3-Q4 2027)
- **Goal**: Build adaptive testing graphs and personalized tutor agents.
- **Deliverables**:
  - Student learning graph modeling.
  - Real-time diagnostic and correction workflows.
- **Success Criteria**: Adaptive quiz engine adjusts question difficulty dynamically.

### Phase 6: Mobile and Offline Synchronization (2028)
- **Goal**: Support mobile apps with offline local synchronization.
- **Deliverables**:
  - Lightweight payload optimization and synchronization protocols.
  - Mobile push notification queues.
