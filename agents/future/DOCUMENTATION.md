# Future Agent Integration & Architecture Guide

This guide details the steps required to develop, build, and deploy new agents into the Padhaku-Core ecosystem.

---

## 1. Step-by-Step Boilerplate Creation

To spin up a new agent, developers must follow this directory layout pattern:

```text
agents/<new-agent-name>/
├── README.md               # Purpose, Scope, Dependencies
├── SPECIFICATION.md        # Data Contracts, Configurations, Communication
├── DOCUMENTATION.md        # Architecture, Error Handling, Operations
├── src/
│   ├── __init__.py
│   ├── main.py             # Event loop & server startup
│   ├── config.py           # Env loading and validations
│   ├── handlers/           # Event and API request handlers
│   └── models/             # Data schemas and structures
├── tests/
│   ├── __init__.py
│   ├── test_handlers.py
│   └── test_integration.py
├── Dockerfile
└── requirements.txt
```

### 1.1 Step 1: Define schemas first
- Define your input and output objects.
- Save the JSON schema templates in the `/schemas/` repository.
- Verify that your data models match other downstream and upstream expectations.

### 1.2 Step 2: Implement Config validation
Create a python config loader that checks environment parameters at startup, throwing exceptions if required configurations are missing:
```python
import os

class Config:
    def __init__(self):
        self.broker_url = os.getenv("BROKER_URL")
        if not self.broker_url:
            raise ValueError("BROKER_URL environment variable is required.")
```

---

## 2. Standard Error Handling & Retry Template

New event-consumer agents must follow this standard retry loop for resilient processing:

```python
import time
import logging

logger = logging.getLogger(__name__)

def handle_message_with_retry(process_func, message_payload, max_retries=3):
    retry_count = 0
    base_delay = 1.5
    
    while retry_count < max_retries:
        try:
            # Execute business logic
            process_func(message_payload)
            return True
        except TemporaryDependencyError as e:
            retry_count += 1
            delay = base_delay ** retry_count
            logger.warning(f"Temporary failure. Retrying in {delay}s... Error: {e}")
            time.sleep(delay)
        except Exception as e:
            logger.error(f"Critical unrecoverable error: {e}")
            send_to_dlq(message_payload)
            raise e
            
    # If max retries exceeded
    logger.error("Max retries exceeded. Routing to Dead Letter Queue.")
    send_to_dlq(message_payload)
    return False
```

---

## 3. Unit and Integration Testing Guidelines

- **Mock external endpoints**: Always mock calls to other agents, LLM providers, and databases during unit test execution.
- **Run local dependency mocks**: Use test containers (e.g. `testcontainers-python` or docker-compose) to spin up local postgres, redis, or rabbitmq instances for integration testing before merging pull requests.

---

## 4. Kubernetes Deployment Blueprint

Every agent is deployed using a standard Helm template configured with resource limits and auto-scalers:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: template-agent
  labels:
    app: template-agent
spec:
  replicas: 2
  selector:
    matchLabels:
      app: template-agent
  template:
    metadata:
      labels:
        app: template-agent
    spec:
      containers:
      - name: agent
        image: padhaku/template-agent:latest
        resources:
          limits:
            cpu: "500m"
            memory: "512Mi"
          requests:
            cpu: "200m"
            memory: "256Mi"
        ports:
        - containerPort: 8080
        livenessProbe:
          httpGet:
            path: /health
            port: 8080
          initialDelaySeconds: 15
          periodSeconds: 20
```
