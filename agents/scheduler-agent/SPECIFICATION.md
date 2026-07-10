# Scheduler Agent Technical Specification

This document provides the formal technical specification for the **Scheduler Agent** in Padhaku-Core.

---

## 1. Inputs
Task schedule configurations are parsed from central environment YAML/JSON definitions.

### Execution Matrix Specification
The agent tracks three primary recurring pipelines:

```json
{
  "execution_matrix": [
    {
      "task_id": "task_daily_current_affairs",
      "cron": "0 1 * * *",
      "target_exchange": "exchange.agent.current-affairs",
      "routing_key": "curation.start",
      "timeout_seconds": 900
    },
    {
      "task_id": "task_weekly_db_diagnostics",
      "cron": "0 2 * * 0",
      "target_exchange": "exchange.system.maintenance",
      "routing_key": "db.diagnostics",
      "timeout_seconds": 3600
    },
    {
      "task_id": "task_monthly_analytics_compile",
      "cron": "0 3 1 * *",
      "target_exchange": "exchange.agent.analytics",
      "routing_key": "analytics.compile",
      "timeout_seconds": 1800
    }
  ]
}
```

---

## 2. Outputs
Trigger event payloads sent to message brokers.

### Output Trigger Event Schema
```json
{
  "event_id": "uuid-v4",
  "task_id": "task_daily_current_affairs",
  "dispatched_at": "ISO-8601-Timestamp",
  "correlation_id": "req-98f98a21-98cc",
  "payload": {
    "execution_token": "jwt-token-string",
    "params": {}
  }
}
```

---

## 3. Dependencies
- **Distributed Coordinator**: Redis (to manage lock states).
- **Message Broker**: RabbitMQ (to dispatch startup cues).
- **Data Audit DB**: PostgreSQL table `scheduler_runs` for tracking execution states.

---

## 4. Configuration
Key configurations managed via environment variables:

| Environment Variable | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `REDIS_LOCK_HOST` | String | `localhost` | Redis server hostname. |
| `SCHEDULER_POLL_MS` | Integer | `1000` | Cron polling tick rate in milliseconds. |
| `JWT_EXECUTION_SECRET` | String | (Required) | Secret key for signing trigger tokens. |

---

## 5. Validation Rules
1. **Cron Format Constraints**:
   - Must strictly follow standard 5-field cron syntax: `minute hour day-of-month month day-of-week`.
2. **Overlap Locking Rules**:
   - Before executing a dispatch, the agent runs a Redis check: `SET key value NX PX timeout`.
   - If the lock acquisition fails, the dispatch is blocked and marked `BLOCKED_OVERLAP`.
3. **Execution Time Bounds**:
   - Every task must declare a `timeout_seconds` attribute, bounded between $[10, 86400]$ seconds.
4. **No Circular Dependencies**:
   - Direct dependencies in sequence chains must be directed acyclic graphs (DAGs).

---

## 6. Communication Rules
- **Queue Dispatches**: Publishes JSON payloads to target exchanges over AMQP channels.
- **Heartbeat Endpoint**: Emits health pulses on REST endpoint `/api/v1/scheduler/heartbeat` every 30 seconds.

---

## 7. Security
- **Execution Token Signature**: Trigger messages contain a signed JWT token containing the `task_id` and an expiration timestamp ($120$ seconds max) to prevent replay attacks.
- **Role Permissions**: The broker routing topology restricts the scheduler to writing only to specific task exchanges.
