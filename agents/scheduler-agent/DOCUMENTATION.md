# Scheduler Agent Operational Documentation

This document describes the operational instructions, logging format, metrics collection, error recovery, and future roadmap improvements for the **Scheduler Agent**.

---

## 1. Error Handling & Troubleshooting
The scheduler isolates execution errors to prevent global schedule drift or freeze states.

| Error Code | Trigger Condition | Recommended Resolution |
| :--- | :--- | :--- |
| `ERR_LOCK_ACQUISITION_FAIL`| A task lock cannot be acquired because a previous run is active.| Check for hung processes; force-release the Redis lock if safe. |
| `ERR_BROKER_UNREACHABLE` | RabbitMQ server is offline or rejects connection. | Check broker server status; verify port mapping. |
| `ERR_RUN_TIMEOUT` | A dispatched task exceeds its declared `timeout_seconds`. | Reclaim the lock; update task state to `FAILED_TIMEOUT`. |
| `ERR_INVALID_CRON_SYNTAX` | A schedule string fails to compile. | Validate syntax against the cron parser rule set. |

---

## 2. Retry Strategy
- **Broker Dispatches**: If RabbitMQ is down, the scheduler caches dispatches locally and retries up to `5` times with a `2s` fixed backoff.
- **Lock Lease Renewal**: During long tasks, the scheduler runs lock extension checks every `30` seconds. If renewal fails, it aborts tracking.
- **Failed Tasks**: Job targets execute their internal retries. The scheduler does not retry triggered jobs; it only logs execution status.
- **Dead Letter Queue (DLQ)**: Dispatched messages that bounce are routed to the system administrator alerts queue.

---

## 3. Logging Strategy
Logs are written to standard output using JSON formatting to trace timing.

### Structured Log Layout
```json
{
  "timestamp": "2026-07-10T14:30:00.123Z",
  "level": "INFO",
  "correlation_id": "req-98f98a21-98cc",
  "agent": "scheduler-agent",
  "task_id": "task_daily_current_affairs",
  "message": "Successfully dispatched task trigger event",
  "meta": {
    "cron_expression": "0 1 * * *",
    "lock_acquired": true,
    "duration_ms": 32
  }
}
```

---

## 4. Metrics & KPIs
Runtimes track:
- **Trigger Jitter**: Deviation from schedule time (target $\le 100$ ms).
- **Active Lock Counts**: Count of currently leased keys in Redis.
- **Success/Failure Ratio**: Rate of completed vs failed/timeout dispatches (target $\ge 99.9\%$).
- **Database Lock Latency**: Time to fetch and set leases in Redis (target $\le 5$ ms).

---

## 5. Future Improvements
- **Dynamic Load-Shedding**: Automatically delaying non-critical tasks (such as weekly diagnostics) if real-time student API load is high.
- **Distributed Cron Clustering**: Running multiple scheduler instances in active-active configurations with partition tolerance.
- **Visual Flow Orchestrator**: Creating a web interface to visualize task dependencies and trigger manual overrides.
