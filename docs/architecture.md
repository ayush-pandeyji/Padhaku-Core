# Architecture Specification

This document details the multi-layered layout of **Padhaku-Core**, detailing domain boundaries, module responsibilities, and how they interface.

---

## 1. Layers Overview

```
┌─────────────────────────────────────────────────────────┐
│                       API Contract                      │
└────────────────────────────┬────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────┐
│                       AI Layer                          │
│     (Prompt Lib, Agent Orchestration, Hermes Engine)    │
└────────────────────────────┬────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────┐
│                     Content Pipeline                    │
│    (Generation, Validation, Deduplication, Review)     │
└────────────────────────────┬────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────┐
│                    Shared Infrastructure                │
│    (Schemas, Templates, Validators, Logs, Scheduler)    │
└─────────────────────────────────────────────────────────┘
```

The system is organized into eleven distinct layers, separated by interfaces:

1. **API Contract Layer**: Declares API specifications, endpoints, serialization conventions, and request/response shapes (see `docs/api-contract.md`).
2. **AI Layer**: Houses prompt templates, system instructions, LLM connectors (Gemini, Claude), and specialized agent controllers (Hermes framework).
3. **Content Pipeline Layer**: Manages the generation, enrichment, parsing, formatting, and optimization of student study resources.
4. **Validation Layer**: Executes schema checks, semantic validation, educational syllabus matching, and safety checks (see `validators/`).
5. **Deduplication Layer**: Runs vector-similarity scans to ensure newly generated questions or notes are not identical to existing materials.
6. **Admin Review Layer**: Maintains a human-in-the-loop queue for flagged outputs, allowing admin override and scoring.
7. **Publishing Layer**: Deploys approved assets to target databases and syncs data to Padhaku Portal and Padhaku Juniors.
8. **Notification Layer**: Orchestrates event-driven notifications across Telegram, Email, and Push Services.
9. **Analytics Layer**: Tracks system metrics, agent generation accuracy, latency, and user interaction signals.
10. **Knowledge Base Layer**: Centralized repository of reference databases, syllabus charts, and training sets.
11. **Shared Services Layer**: Houses utilities, math formatters, file helpers, and configurations.

---

## 2. Design Principles
- **Loose Coupling**: Agents and services communicate using standardized schemas, allowing independent updates.
- **State Machine Pipeline**: Content moves through strict states (`draft` → `validating` → `review` → `published`) using the content-pipeline tracker.
- **Model Agnostic**: LLM interactions use abstract wrapper layers, allowing model upgrades without rewriting agents.
