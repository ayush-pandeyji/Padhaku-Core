# Agent Architecture

> **Scope:** Hermes orchestrator hierarchy and the complete grouping of all 19+ AI agents in Padhaku-Core.

---

## Diagram

```mermaid
graph TD
    Hermes["Hermes Orchestrator\n(Agent Framework)"]

    subgraph ContentAgents["Content Agents"]
        QuizAgent["quiz-agent"]
        AssignmentAgent["assignment-agent"]
        NotesAgent["notes-agent"]
        StudyMaterialAgent["study-material-agent"]
        DppAgent["dpp-agent"]
        CurrentAffairsAgent["current-affairs-agent"]
        MagazineAgent["magazine-agent"]
    end

    subgraph ValidationAgents["Validation Agents"]
        ContentValidator["content-validator-agent"]
        DuplicateChecker["duplicate-checker-agent"]
    end

    subgraph PublicationAgents["Publication Agents"]
        PublisherAgent["publisher-agent"]
        SocialMediaAgent["social-media-agent"]
    end

    subgraph SupportAgents["Support Agents"]
        SchedulerAgent["scheduler-agent"]
        NotificationAgent["notification-agent"]
        AnalyticsAgent["analytics-agent"]
        RecommendationAgent["recommendation-agent"]
        SearchAgent["search-agent"]
        ReviewAgent["review-agent"]
    end

    subgraph ExternalLayer["External AI"]
        GeminiAI["Google Gemini AI"]
    end

    Hermes --> ContentAgents
    Hermes --> ValidationAgents
    Hermes --> PublicationAgents
    Hermes --> SupportAgents

    QuizAgent -->|"LLM inference"| GeminiAI
    AssignmentAgent -->|"LLM inference"| GeminiAI
    NotesAgent -->|"LLM inference"| GeminiAI
    StudyMaterialAgent -->|"LLM inference"| GeminiAI
    DppAgent -->|"LLM inference"| GeminiAI
    CurrentAffairsAgent -->|"LLM inference"| GeminiAI
    MagazineAgent -->|"LLM inference"| GeminiAI

    ContentValidator -->|"Validation call"| GeminiAI
    DuplicateChecker -->|"Embedding search"| GeminiAI
```

---

## Explanation

The agent architecture follows a **hub-and-spoke orchestration model** built on the Hermes framework. Hermes acts as the single orchestrator, responsible for agent lifecycle management, task routing, concurrency control, and observability instrumentation. No agent communicates directly with another without passing through or being dispatched by Hermes.

**Content Agents** are the primary producers of the platform. Each agent specialises in a content type: `quiz-agent` generates MCQ and structured quiz sets; `assignment-agent` produces graded assignment problem sets; `notes-agent` summarises and structures study notes; `study-material-agent` compiles comprehensive learning modules; `dpp-agent` creates Daily Practice Problems; `current-affairs-agent` generates current-events-based content; and `magazine-agent` assembles periodic digest content. All seven agents call Gemini AI for LLM inference.

**Validation Agents** act as a quality gate after content generation. `content-validator-agent` checks factual accuracy, curriculum alignment, and formatting standards. `duplicate-checker-agent` performs semantic embedding search against the existing content corpus to prevent redundant publication. Both use Gemini for their AI operations.

**Publication Agents** handle post-approval distribution. `publisher-agent` persists approved content to the production database and triggers downstream consumers. `social-media-agent` formats and schedules content for social distribution channels.

**Support Agents** are cross-cutting services that any agent or pipeline stage may call: `scheduler-agent` manages cron-driven job queues; `notification-agent` dispatches alerts to teachers and admins; `analytics-agent` records content performance metrics; `recommendation-agent` powers personalised content surfacing; `search-agent` maintains and queries the search index; and `review-agent` manages the human review queue state machine.

---

## Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| Single orchestrator (Hermes) | Centralised dispatch avoids agent-to-agent coupling and simplifies tracing |
| Agent groups by function | Clear separation makes onboarding and failure isolation easier |
| All LLM calls via Gemini | One API key, one quota, one observability path for all AI operations |
| Validation as a separate group | Decouples quality enforcement from content generation; can be swapped independently |

---

## Related Documents

- [System Overview](./system-overview.md)
- [Workflow Overview](./workflow-overview.md)
- [Review Pipeline](./review-pipeline.md)
- [Agent System Documentation](../../agents/README.md)
- [← Diagrams Index](./README.md)
