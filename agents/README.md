# Padhaku Ecosystem AI Agent Specification Library

Welcome to the canonical specification and documentation vault for the **Padhaku Ecosystem AI Agents**. This directory structures the design, inputs, outputs, roles, and validation rules for every automated actor operating in Padhaku-Core.

---

## 1. Overview
The Padhaku AI Agent Framework establishes the design contracts for all autonomous, generative, and analytical services in the ecosystem. By designing these agents in a framework-independent manner, we allow development teams to implement them using Hermes, LangGraph, CrewAI, or direct SDK connections while guaranteeing compatibility with our core content schemas.

## 2. Directory Layout & Agent Catalog
The agents are grouped into functional domains, each directory containing a `README.md` (overview), `SPECIFICATION.md` (data limits & inputs/outputs), and `DOCUMENTATION.md` (implementation, scaling, and error bounds):

### 2.1 Core Generative Agents
*   [quiz-agent/](quiz-agent/README.md): Generates educational quizzes and question banks.
*   [assignment-agent/](assignment-agent/README.md): Generates student assignments and marking rubrics.
*   [study-material-agent/](study-material-agent/README.md): Generates lecture notes and textbook summaries.
*   [notes-agent/](notes-agent/README.md): Generates condensed revision notes and flashcards.
*   [dpp-agent/](dpp-agent/README.md): Generates Daily Practice Problem sheets.

### 2.2 Periodic Content Agents
*   [current-affairs-agent/](current-affairs-agent/README.md): Extracts daily news and maps competitive exam relevance.
*   [magazine-agent/](magazine-agent/README.md): Aggregates monthly news roundups.

### 2.3 Operations & Delivery Agents
*   [social-media-agent/](social-media-agent/README.md): Generates campaign posts and hashtags.
*   [notification-agent/](notification-agent/README.md): Dispatches multi-channel alerts and push messages.
*   [publisher-agent/](publisher-agent/README.md): Deploys content assets to search indexes and CDNs.
*   [scheduler-agent/](scheduler-agent/README.md): Manages job executions and retry loops.

### 2.4 Quality & Safety Agents
*   [review-agent/](review-agent/README.md): Coordinates human-in-the-loop approvals.
*   [content-validator-agent/](content-validator-agent/README.md): Validates JSON schemas and LaTeX syntax.
*   [duplicate-checker-agent/](duplicate-checker-agent/README.md): Audits vector similarity to prevent repeats.

### 2.5 Insights & Search Agents
*   [analytics-agent/](analytics-agent/README.md): Aggregates view telemetry and student accuracies.
*   [recommendation-agent/](recommendation-agent/README.md): Suggests study paths and weak topic tasks.
*   [search-agent/](search-agent/README.md): Indexes study materials for student searches.

---

## 3. Agent Relationship Map

The following coordinate map traces how content flows through generative, validation, and delivery agents:

```
                  ┌──────────────────────────────────────────────┐
                  │               Scheduler Agent                │
                  └───────┬──────────────────────────────┬───────┘
                          │ (Trigger Jobs)               │ (Trigger Jobs)
                          ▼                              ▼
  ┌──────────────────────────────────────┐      ┌─────────────────┐
  │ Generative Agents (Quiz, Notes, etc.)│      │ Current Affairs │
  └──────────────────┬───────────────────┘      └────────┬────────g
                     │ (Draft output)                    │
                     ▼                                   ▼
  ┌──────────────────────────────────────────────────────────────┐
  │                   Content Validator Agent                    │
  └──────────────────────────────┬───────────────────────────────┘
                                 │ (Validated output)
                                 ▼
  ┌──────────────────────────────────────────────────────────────┐
  │                   Duplicate Checker Agent                    │
  └──────────────────────────────┬───────────────────────────────┘
                                 │ (Unique assets)
                                 ▼
  ┌──────────────────────────────────────────────────────────────┐
  │                         Review Agent                         │
  └──────────────────────────────┬───────────────────────────────┘
                                 │ (Approved status)
                                 ▼
  ┌──────────────────────────────────────────────────────────────┐
  │                       Publisher Agent                        │
  └────────┬────────────────────────────────────────────┬────────┘
           │ (Asset deployment)                         │ (Dispatch alert)
           ▼                                            ▼
  [ Databases & CDNs ]                          [ Notification Agent ]
```

---

## 4. Design Guidelines

To preserve modularity and high cohesion:
1.  **Agent Isolation**: Agents must be implemented as isolated services communicating via message queues. No agent should access another agent's database models or write-states.
2.  **Schema Enforced Transactions**: All communications must satisfy our standard JSON schemas.
3.  **Strict Error Separation**: In-process runtime failures must be caught within the agent's boundaries and handled via retries or failback stubs, preventing cascade failures.
