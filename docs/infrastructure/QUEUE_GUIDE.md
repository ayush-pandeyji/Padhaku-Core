# Cloudflare Queues Integration & Operations Guide

Cloudflare Queues enable asynchronous background processing of tasks in `padhaku-core-api` to keep HTTP operations fast and resilient.

---

## 📨 Queue Reliability Architecture

We map producers and consumers inside the Hono gateway using a unified `QueueConsumer` routing class with enterprise resiliency features:

```
                  ┌───────────────────────┐
                  │   HTTP Hono Gateway   │
                  └───────────┬───────────┘
                              │
                              ▼
                  ┌───────────────────────┐
                  │   Cloudflare Queue    │
                  └───────────┬───────────┘
                              │
                              ▼
                  ┌───────────────────────┐
                  │     QueueConsumer     │
                  └───────────┬───────────┘
                              │
         ┌────────────────────┼────────────────────┐
         ▼                    ▼                    ▼
  [Idempotency Check]  [Poison Msg Filter]  [Exp Backoff Retry]
```

### 1. Exponential Backoff Retries
If processing a message fails, `QueueConsumer` handles retries programmatically inside [QueueManager](file:///a:/GitHub/Padhaku-Core/backend/apps/worker-api/src/modules/workflow/QueueManager.ts):
* Max retries is set to `3`.
* Uses exponential backoff delays:
  $$\text{Delay} = 2^{(3 - \text{retriesRemaining})} \times 10\text{ seconds}$$

### 2. Poison Message Detection
If a message's `attempts` counter exceeds `3`, the consumer class immediately flags it as poison. It logs a high-severity SRE alert, writes a telemetry data point to the Analytics Engine, and acknowledges the message (`msg.ack()`) to eject it from the processing queue, preventing infinite loops.

### 3. Idempotency Check
To guarantee at-least-once delivery without duplicate executions:
* On message entry, we check if the unique `messageId` exists in the local KV cache namespace (`idempotency:queue:<id>`).
* If present, we skip processing and acknowledge.
* If not, we process the task and write the key with a `24-hour` expiration TTL.

---

## 🛠️ Consumer Timeout & Batch Config

Queues are configured with safety buffers to prevent hanging tasks:
* **`max_batch_size`**: Set to `10` messages per invocation to keep memory footprints low (within the 128MB Workers limit).
* **`max_batch_timeout`**: Set to `30` seconds to prevent blocking queue backlog progression.
* **DLQ redirection**: If configured in Cloudflare Dashboard, unacknowledged failed messages are automatically redirected to the Dead Letter Queue.
