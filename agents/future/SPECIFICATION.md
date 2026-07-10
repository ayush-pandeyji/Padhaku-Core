# Future Agent Standardization Specification

This document details the architectural interface specifications, protobuf event envelopes, configuration structures, and compliance tests required for introducing a new agent to Padhaku-Core.

---

## 1. Standard Data Contracts (Template schemas)

Every future agent must implement the standard health and event payload structures.

### 1.1 Input Event envelope (CloudEvent Schema)
New agents must subscribe to events using standard CloudEvents formatting.

```json
{
  "specversion": "1.0",
  "type": "com.padhaku.agent.action",
  "source": "/my-generator-agent",
  "id": "A234-1234-1234",
  "time": "2026-07-10T14:00:00Z",
  "datacontenttype": "application/json",
  "data": {
    "agent_command": "execute_task",
    "parameters": {},
    "tracking_metadata": {
      "correlation_id": "corr-9988-xyz",
      "user_id": "user-456"
    }
  }
}
```

### 1.2 Output Health Check contract
Each agent must expose a health check on `GET /health` responding with:

```json
{
  "status": "UP",
  "version": "1.0.0",
  "checks": {
    "database": "UP",
    "broker": "UP",
    "cache": "UP"
  },
  "uptime_seconds": 15000
}
```

---

## 2. Configuration Standards

All agents must load configurations from environment variables conforming to standard suffixes:

| Suffix | Type | Description | Example |
|--------|------|-------------|---------|
| `_HOST` | String | Server host name or IP address. | `DATABASE_HOST` |
| `_PORT` | Integer | Connection port. | `DATABASE_PORT` |
| `_USER` | String | Authorized user credential name. | `BROKER_USER` |
| `_PASSWORD` | String | Connection password (injected via secrets). | `BROKER_PASSWORD` |
| `_TIMEOUT_MS` | Integer | Connection/Request timeout value. | `HTTP_TIMEOUT_MS` |

---

## 3. Communication Standards (Event Broker)

- **Message Broker**: RabbitMQ.
- **Routing Key Strategy**: New agents must bind to specific routing keys on the topic exchange `amq.topic` using the pattern `agent.name.event_action`.
- **Serialization format**: JSON (UTF-8 encoded) or Protobuf for low-latency interfaces.

---

## 4. Metrics & Logging Template

### 4.1 Prometheus Instrumentation
New agents must expose metrics at `/metrics` tracking:
- `http_requests_total`: Total HTTP requests counter (labels: `method`, `handler`, `status`).
- `event_processing_duration_seconds`: Histogram of event loop times.
- `error_total`: Total exceptions caught (labels: `exception_type`, `handling_block`).

### 4.2 Logging standard
Log messages must output to `stdout` in JSON layout:
```json
{"timestamp":"2026-07-10T14:00:00Z","level":"INFO","message":"Ready for incoming requests","context":{"agent":"translation-agent","environment":"production"}}
```

---

## 5. Security Checklist
- **Secrets Management**: No plaintext credentials in files. Secret keys must be loaded from Kubernetes secrets or hashicorp vaults.
- **TLS**: Use TLS 1.3 for all internal service communication.
- **Input Sanitization**: Run HTML/SQL parameter sanitization on all input fields.

---

## 6. Definition of Done (DoD) for New Agents
1. Data schemas are committed and registered in `/schemas/`.
2. Python project configures unit test suites using PyTest with coverage exceeding 90%.
3. Dockerfiles utilize multi-stage minimal builds (`distroless` or `alpine` base layers).
4. README.md, SPECIFICATION.md, and DOCUMENTATION.md are completely filled out with zero placeholder texts.
