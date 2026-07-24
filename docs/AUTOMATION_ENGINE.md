# Enterprise Automation & Workflow Engine

This document outlines the core architecture of the **Padhaku Automation & Workflow Engine**, including trigger parsing, queue retry backoffs, and scheduler patterns.

---

## 1. Engine Lifecycle Architecture

```mermaid
sequenceDiagram
    participant S as WorkflowScheduler
    participant E as WorkflowEngine
    participant Q as QueueManager
    participant AI as AI Gateway Engines
    
    S->>E: Tick (evaluates cron skip policy)
    E->>E: Evaluate filter conditions (e.g. branch match)
    alt Conditions Passed
        E->>Q: Enqueue Action Steps
        Q->>AI: Dispatch (NotesEngine, QuizEngine, etc)
    else Conditions Failed
        E->>E: Skip execution logging
    end
```

---

## 2. Queue Manager Architecture

The `QueueManager` directly binds to Cloudflare Queues:
- **Priority Routing**: Categorizes payloads as `high`, `medium`, or `low`. High priority events bypass secondary processing pipelines.
- **Dead Letter Queue (DLQ)**: Once message retry counts reach zero, payloads are moved to the DLQ to prevent infinite loops.
- **Exponential Backoff**: Schedules retry delays:
  $$\text{delaySeconds} = 2^{(3 - \text{retries})} \times 10\text{ seconds}$$

---

## 3. Prebuilt Automation Templates

The engine includes 12 built-in automation pipelines ready for deployment:
1. **Daily Current Affairs**: Extracts RSS articles daily at 1:00 AM, runs summaries, and publishes to CMS.
2. **Daily Quiz**: Builds MCQ packages daily at 8:00 AM.
3. **Weekly Quiz**: Consolidates weekly topics every Sunday.
4. **Monthly Magazine**: Packages monthly summary cheat sheets.
5. **Exam Countdown**: Sends email countdown warnings.
6. **GTU Revision Notes**: Compiles university revision drafts.
7. **GATE Revision Notes**: Generates formula sheets.
8. **PDF Processing**: Orchestrates notes extraction on document ingestion.
9. **Teacher Upload Pipeline**: Runs short notes summary on class uploads.
10. **Social Campaign**: Automatically shares student achievements on LinkedIn.
11. **Weekly Analytics Report**: Aggregates platform cost/usage reports.
12. **Student Reminder**: Triggers daily WhatsApp activity checkins.
