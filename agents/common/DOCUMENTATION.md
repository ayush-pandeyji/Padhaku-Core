# Common Agent Developer Documentation

This document defines the runtime lifecycle, logging configurations, error handling policies, retry strategies, and health monitoring guidelines for all agents in the Padhaku Ecosystem.

---

## 1. Agent Runtime Lifecycle

```
1. Receive Queue Msg ──> 2. Ground RAG Context ──> 3. Interpolate Variables
                                                               │
5. Queue Next Event  <──   4. Run Schema Audit   <──   4. LLM Inference
```

1.  **Receive Queue Message**: Agent is triggered via messaging queues containing target platform and topic parameters.
2.  **Ground RAG Context**: Connects to indexing databases to retrieve syllabus limits.
3.  **Interpolate Variables**: Injects variables into templates.
4.  **LLM Inference**: Transmits prompt payload to the LLM connector.
5.  **Run Schema Audit**: Validates outputs against JSON schemas.
6.  **Queue Next Event**: Sends output payload to review or publishing queues.

---

## 2. Retry Policy & Failure Handling

To handle transient API quotas or network failures:
*   **Default Retries**: Enforce **4** retry attempts.
*   **Backoff Strategy**: Exponential backoff with delay parameters:
    $$Delay = \text{Initial Delay (1000ms)} \times \text{Backoff Factor (2.0)}^{\text{Attempt}}$$
*   **Retryable Failures**: Outages, API rate limits (HTTP 429), and connection timeouts.
*   **Non-Retryable Failures**: Validation crashes, missing required variables, or prompt safety violations. These immediately transition the agent state to `FAILED`.

---

## 3. Health Monitoring & Telemetry
Agents must expose standard operational metrics:
*   **Heartbeat**: Publish a heartbeat signal to Redis every **30 seconds** (`padhaku.agents.[agent-id].heartbeat`).
*   **Latency Trackers**: Record inference processing times (ms) per generation.
*   **Error Rate Threshold**: Flag an alert sequence if the agent error rate exceeds **5%** in a rolling 10-minute window.

---

## 4. Logging Standards
*   **Formatting**: Logs must use structured JSON format.
*   **PII Scrubbing**: Logs must redact personal student names, phone numbers, or passwords.
*   **Log Levels**:
    *   `DEBUG`: Tracing variables injection and raw model inputs/outputs.
    *   `INFO`: Tracing task starts, durations, and completions.
    *   `WARN`: Tracing validation failures, retries, and rate limit delays.
    *   `ERROR`: Tracing unhandled exceptions and fatal execution crashes.

---

## 5. Security Standards
*   **Secret Isolation**: Agents must never read key files or secret variables from configuration directories. They must access them via environment bindings.
*   **Least Privilege Access**: Restrict agent access permissions to specific database scopes (e.g., the `quiz-agent` cannot read user password databases).
