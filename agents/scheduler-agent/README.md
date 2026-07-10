# Scheduler Agent

The **Scheduler Agent** is the centralized coordination and cron execution engine for Padhaku-Core. It manages task schedules, coordinates multi-agent workflows, runs routine maintenance jobs, and executes the platform's daily, weekly, and monthly execution matrices.

---

## 1. Purpose
The scheduler ensures that recurring background tasks (e.g. daily news ingestion, monthly magazine compiling, weekly database audits) run on schedule and without conflict. It acts as the heartbeat of the platform, locking overlapping tasks and tracking execution states.

---

## 2. Responsibilities
- **Cron Orchestration**: Parsing and executing tasks according to standard cron expressions.
- **Task Dispatching**: Triggering target agents by publishing execution tokens to RabbitMQ/EventGrid.
- **Lock Management**: Acquiring database/Redis lock leases to prevent concurrent runs of identical tasks.
- **Sequence Orchestration**: Coordinating multi-step pipelines (e.g. triggering validation only after ingestion succeeds).
- **Execution Tracking**: Logging status, execution time, and system health statistics.

---

## 3. Scope
- **In-Scope**:
  - Running execution schedules defined in the platform settings.
  - Ensuring single-instance execution locks.
  - Dispatching events to initiate agent actions.
  - Logging task execution parameters.
- **Out-of-Scope**:
  - Executing actual payload tasks (e.g. scraping, PDF compiling, or posting).
  - Managing user request API routers.
  - Directly running database backup procedures.

---

## 4. Inputs & Outputs

### Inputs
- **Execution Matrix**: Map of cron schedules, targets, and parameters.
- **Task Definitions**: JSON definitions of agent triggers and settings.

### Outputs
- **Task Dispatch Event**: Message broker payload starting the target agent execution.
- **Execution Log entry**: Status record (started, completed, failed) in the job audit database.

---

## 5. Related Agents & Integrations
- **[current-affairs-agent](file:///a:/GitHub/Padhaku-Core/agents/current-affairs-agent/)**: Triggered daily at 01:00 UTC.
- **[magazine-agent](file:///a:/GitHub/Padhaku-Core/agents/magazine-agent/)**: Triggered monthly on the 1st at 03:00 UTC.
- **[notification-agent](file:///a:/GitHub/Padhaku-Core/agents/notification-agent/)**: Dispatches alerts for execution alerts.
- **[publisher-agent](file:///a:/GitHub/Padhaku-Core/agents/publisher-agent/)**: Invoked to lock and execute scheduled updates.

---

## 6. Non-Responsibilities
- Does not edit learning content.
- Does not manage front-end user interfaces.
- Does not perform authentication updates for students.

---

## 7. Examples
Below is an example of an Execution Matrix configuration:

```json
{
  "task_name": "daily_current_affairs_ingest",
  "cron_expression": "0 1 * * *",
  "target_agent": "current-affairs-agent",
  "parameters": {
    "exam_targets": ["upsc", "ssc"],
    "scraping_depth": 3
  },
  "execution_limit_seconds": 3600
}
```

---

## 8. Acceptance Criteria
- Tasks must trigger within 500ms of their scheduled cron time.
- Redis lock tokens must be successfully leased before any task execution starts.
- Overlapping runs of identical tasks must be prevented and flagged in system logs.
- Trigger failures must automatically generate retry tasks up to the config limit.

---

## 9. Definition of Done (DoD)
1. Unit tests for cron parsing and Redis lease management pass.
2. Verified that overlapping jobs are blocked.
3. Deployed to production.
4. Documentation updated.
