# Review Agent Documentation

This documentation provides a deep technical walkthrough of the architectural patterns, state transitions, operations, and error handling for the **Review Agent**.

---

## 1. Architectural Overview

The Review Agent is implemented as an event-driven worker. It sits between the content generation agents (`quiz-agent`, `study-material-agent`) and the delivery/publishing system (`publisher-agent`).

### Sequence Diagram
```mermaid
sequenceDiagram
    participant QA as Quiz Agent
    participant CV as Content Validator
    participant RA as Review Agent
    participant DB as PostgreSQL DB
    participant PA as Publisher Agent

    QA->>CV: Submit Draft (content.draft)
    CV->>CV: Check JSON Schema & Syntax
    CV->>RA: Publish Passed (content.validation.passed)
    Note over RA: Execute LLM Review & Quality Score Calculations
    RA->>DB: Log Evaluation & Decision State
    alt Decision: Approve
        RA->>PA: Publish Event (content.reviewed - Approve)
    else Decision: Needs Revision
        RA->>QA: Publish Event (content.reviewed - Needs Revision)
    else Decision: Reject
        RA->>DB: Update Archive Status
    end
```

---

## 2. Decision States Deep Dive

The Review Agent evaluates draft content and transitions it into one of three strict states:

```mermaid
stateDiagram-v2
    [*] --> DraftSubmitted
    DraftSubmitted --> ValidationPassed
    ValidationPassed --> Evaluating
    
    state Evaluating {
        [*] --> Scoring
        Scoring --> CheckThresholds
    }
    
    CheckThresholds --> Approve : Score >= MIN_CLARITY_SCORE (0.75)
    CheckThresholds --> NeedsRevision : AUTO_REJECT_THRESHOLD < Score < MIN_CLARITY_SCORE
    CheckThresholds --> Reject : Score <= AUTO_REJECT_THRESHOLD (0.40)
    
    NeedsRevision --> DraftSubmitted : Revision Completed
    Approve --> Published
    Reject --> Archived
```

### 2.1 State Definitions and Rules

#### 1. `Approve`
- **Criteria**: Global Quality Score $\ge 0.75$ AND all subscores $\ge 0.70$.
- **Actions**:
  - Sets DB record status to `APPROVED`.
  - Publishes `content.reviewed` with `decision_state: "Approve"`.
  - Content flows downstream to the Publisher Agent.

#### 2. `Needs Revision`
- **Criteria**: $0.40 <$ Global Quality Score $< 0.75$ OR any critical subscore (e.g., Factuality) is flagged.
- **Actions**:
  - Sets DB record status to `NEEDS_REVISION`.
  - Automatically appends structured feedback highlighting error locations (e.g., incorrect mathematics, confusing explanation, poor phrasing).
  - Publishes event targeting the originating generator agent (`quiz-agent` or `study-material-agent`).

#### 3. `Reject`
- **Criteria**: Global Quality Score $\le 0.40$ OR contains toxic language, academic dishonesty (plagiarism/answers to real exam questions), or nonsensical gibberish.
- **Actions**:
  - Sets DB record status to `REJECTED`.
  - Marks content record as archived. No further automated retries are permitted.
  - Generates alert in operations dashboard for systemic analysis of generator model performance.

---

## 3. Operational Procedures

### 3.1 Deployment Configurations
The Review Agent runs as a stateless Docker container within a Kubernetes cluster. 

- **Scale Configuration**:
  - `Min Replicas`: 2
  - `Max Replicas`: 10 (triggers scaling when CPU utilization exceeds 75% or RabbitMQ queue length exceeds 1000 messages)
  - `Memory Limit`: 512MiB
  - `CPU Limit`: 500m

### 3.2 Diagnostic Commands
To check status and manually interact with the agent:

- **Check Health Endpoints**:
  ```bash
  curl http://review-agent-service:8080/health
  ```
- **Inspect Current Queue Status**:
  ```bash
  rabbitmqctl list_queues | grep review.requests
  ```
- **Trigger Manual Review Check (CLI debug)**:
  ```bash
  python -m review_agent.cli evaluate --file=sample_question.json
  ```

---

## 4. Error Handling & Retry Strategy

The Review Agent interfaces with external LLM APIs and databases. Its reliability relies on the following patterns:

```mermaid
flowchart TD
    Request[Receive Review Event] --> RunEval[Run LLM Evaluation]
    RunEval -->|Success| Complete[Publish Review Event]
    RunEval -->|Timeout/RateLimit 429| RetryCount{Retry Count < 3?}
    RetryCount -->|Yes| Backoff[Exponential Backoff + Jitter]
    Backoff --> RunEval
    RetryCount -->|No| MoveDLQ[Move to Dead Letter Queue]
    RunEval -->|Invalid Payload| MoveDLQ
    MoveDLQ --> LogAlert[Trigger Operations Alert]
```

### 4.1 Retry Strategy Specifications
- **Exponential Backoff**: Base delay of $1.5$ seconds, scaling exponentially ($1.5^n$ seconds, where $n$ is retry attempt number).
- **Jitter**: $\pm 100\text{ms}$ random fluctuation to prevent thundering herd problem.
- **Dead Letter Queue (DLQ)**: Failing reviews are directed to `content.review.dlq` for manual developer review and post-mortem analysis.

---

## 5. Implementation Walkthrough

The core evaluation logic performs three consecutive phases:
1. **Rule Engine Validation**: Confirms parameters like metadata tag existence, character counts, and grade compatibility.
2. **Pedagogical LLM Scoring**: Utilizes few-shot LLM prompting to inspect clarity, age-appropriateness, and logical progression.
3. **Synthesis Engine**: Merges scores, resolves borderline values via human-in-the-loop triggers, and constructs the output schema payload.
