# Padhaku AI Agent Framework

This directory houses documentation for specialized AI agents that execute content curation, validation, and analytics tasks.

---

## 1. Agent Relationship Map

```
                ┌──────────────────┐
                │    Quiz Agent    │─────┐
                └──────────────────┘     │
                                         ▼
 ┌──────────┐   ┌──────────────────┐   ┌──────────────┐   ┌──────────────┐
 │  Hermes  ├──►│Content Validator ├──►│Duplicate Chk ├──►│  Publisher   │
 └──────────┘   └──────────────────┘   └──────────────┘   └──────┬───────┘
                                                                 │
                ┌──────────────────┐                             ▼
                │ Assignment Agent │──────────────────────►[ Databases ]
                └──────────────────┘
```

---

## 2. Agent Catalog
We categorize agents into three areas:

### Content Generation
- [quiz-agent/](quiz-agent/README.md): Generates dynamic quizzes.
- [assignment-agent/](assignment-agent/README.md): Generates assignments with marking rubrics.
- [study-material-agent/](study-material-agent/README.md): Generates study summaries.
- [current-affairs-agent/](current-affairs-agent/README.md): Parses daily events.

### Validation & Delivery
- [content-validator/](content-validator/README.md): Schema, grammar, and curriculum accuracy validator.
- [duplicate-checker/](duplicate-checker/README.md): Vector similarity searcher.
- [publisher-agent/](publisher-agent/README.md): Content deployer.
- [notification-agent/](notification-agent/README.md): Multi-channel dispatcher.

### Optimization & Operations
- [social-media-agent/](social-media-agent/README.md): Generates educational content updates.
- [analytics-agent/](analytics-agent/README.md): Metrics and accuracy reporter.
