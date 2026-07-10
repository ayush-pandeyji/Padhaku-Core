# Common Agent Specification

This document details the naming conventions, asynchronous communication rules, and state management specifications applied to all AI agents in the Padhaku Ecosystem.

---

## 1. Naming Standards
*   **Agent Folder & ID**: Must strictly use lowercase kebab-case ending with `-agent` (e.g., `quiz-agent`, `current-affairs-agent`).
*   **Agent Service Class**: Upper PascalCase (e.g., `QuizAgent`, `CurrentAffairsAgent`).
*   **Target Channels**: Logging and messaging topic channels must match the agent ID (e.g., `padhaku.agents.quiz-agent`).

---

## 2. Communication Standards
*   **Asynchronous Message Passing**: Agents communicate by publishing and subscribing to messaging queues (e.g. RabbitMQ, Redis Pub/Sub). Direct HTTP requests between agents are forbidden.
*   **Payload Format**: All messages must wrap payloads inside a standard envelope structure:
```json
{
  "message_id": "UUIDv4",
  "correlation_id": "UUIDv4",
  "sender": "quiz-agent",
  "recipient": "content-validator-agent",
  "timestamp": "2026-07-10T14:00:00.000Z",
  "payload": {}
}
```

---

## 3. Configuration Standards
Agents retrieve their runtimes from two configuration gateways:
1.  **Global Settings**: Model providers, templates, and retries are loaded from `config/settings/ai-settings.yaml`.
2.  **Platform Overrides**: Platform rules (e.g. strictness limits, branding values) are loaded from target platform files (e.g. `config/platforms/portal.yaml`).
3.  **Environment Variables**: Dynamic credentials (API keys) are loaded from environment files (`config/environments/`).

---

## 4. State Management

Every agent operates as a state-machine with five standard states:

```
[IDLE] ──(Job Triggered)──> [WORKING] ──(Output Done)──> [COMPLETED] ──> [IDLE]
                               │
                        (Runtime Failure)
                               │
                               ▼
                            [FAILED] ──(Retry Exhausted)──> [IDLE]
```

*   `IDLE`: Agent is listening to the message queue for job triggers.
*   `WORKING`: Agent is processing prompt context, invoking LLM connectors, or running validations.
*   `COMPLETED`: Generation succeeded; output matches target schema; payload sent to the next queue.
*   `FAILED`: Process crashed or validations failed. Triggers retries or alert sequences.

---

## 5. Future Compatibility & White-Labeling
*   **Open Interfaces**: Ensure output payloads avoid model-specific formats. If a platform migrates from Gemini to another LLM, the output JSON schema remains identical.
*   **Client Overrides**: Build state managers to check for university white-label overrides before compiling prompts, adapting tone configurations.
