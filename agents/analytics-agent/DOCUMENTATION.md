# Analytics Agent Documentation

This document covers the system architecture, mathematical formulas, and operation details of the **Analytics Agent** in Padhaku-Core.

---

## 1. Architectural Overview

The Analytics Agent runs as an event consumer. It monitors RabbitMQ topics for student response events, commits the events to a ClickHouse OLAP database, and recalculates aggregate mastery profiles which are committed to a PostgreSQL transactional database.

```mermaid
flowchart TD
    MQ[RabbitMQ Message Broker] -->|quiz.session.completed| Consumer[Event Consumer Thread]
    Consumer --> WriteClickHouse[(ClickHouse OLAP)]
    Consumer --> ParseStats[Parse Mastery Parameters]
    ParseStats --> ReadPG[(PostgreSQL DB)]
    ReadPG --> CalcMastery[Recalculate Bayesian Mastery]
    CalcMastery --> UpdatePG[Update PG Mastery Matrix]
    UpdatePG --> Publish[Emit analytics.mastery.updated]
```

---

## 2. Mastery Recalculation Algorithm

The mastery metric is calculated using a **Bayesian Knowledge Tracing (BKT)** approximation model. BKT models student learning as a Hidden Markov Model with four parameters:

- $P(L_0)$: Probability the student knows the skill before attempting any questions.
- $P(T)$: Probability the student learns the skill on a transition step (after reading explanations).
- $P(S)$: Probability the student slips (knows the skill but gets it incorrect).
- $P(G)$: Probability the student guesses (does not know the skill but gets it correct).

### Recalculation Formulas:
When a student answers a question correctly:

$$P(L_t | \text{Correct}) = \frac{P(L_{t-1})(1 - P(S))}{P(L_{t-1})(1 - P(S)) + (1 - P(L_{t-1}))P(G)}$$

When a student answers a question incorrectly:

$$P(L_t | \text{Incorrect}) = \frac{P(L_{t-1})P(S)}{P(L_{t-1})P(S) + (1 - P(L_{t-1}))(1 - P(G))}$$

Following the observation step, we update the transition probability:

$$P(L_{t+1}) = P(L_t | \text{Observation}) + (1 - P(L_t | \text{Observation}))P(T)$$

Where:
- Default parameters: $P(L_0) = 0.40$, $P(T) = 0.15$, $P(S) = 0.10$, $P(G) = 0.20$.

---

## 3. Operational Procedures

### 3.1 Database Ingestion Maintenance
Because ClickHouse thrives on bulk writes, the Analytics Agent buffers incoming telemetry logs locally in memory before executing batch insertions:

- **Buffer Settings**: Flushes buffers to ClickHouse every 10,000 entries or 10 seconds, whichever comes first.
- **Buffer Failure Policy**: In the event of a ClickHouse connection drop, buffers write to local disk queues (`/var/data/analytics-agent/buffer/`) to prevent data loss.

### 3.2 CLI Commands
- **Manually Recalculate Student Mastery**:
  ```bash
  python -m analytics_agent.cli recalculate --student_id student-12345 --subject Mathematics
  ```
- **Check ClickHouse Table Sizes and Health**:
  ```bash
  clickhouse-client --query "SELECT table, formatReadableSize(size) AS size FROM system.parts WHERE active"
  ```

---

## 4. Error Handling & Retry Strategy

### 4.1 Database Writes Failure
- **Exceptions Caught**: `ClickHouseError`, `PostgreSQLError`.
- **Handling**:
  - The message processing is retried with an exponential backoff.
  - If PG transactional writes fail but ClickHouse writes succeed, the event ingestion completes, but the mastery recalculation job is queued for a delayed execution retry.

### 4.2 Telemetry Parsing Failures
- Malformed events containing un-parseable JSON or corrupted strings bypass retries entirely and are sent directly to the dead-letter queue `analytics.telemetry.dlq`.

---

## 5. Implementation Walkthrough
A conceptual skeleton of the processing loop:
```python
def on_quiz_completed(ch, method, properties, body):
    try:
        event = json.loads(body)
        
        # 1. Bulk insert to telemetry table
        clickhouse_buffer.append(event)
        
        # 2. Extract concept attempts and update PostgreSQL mastery profiles
        student_id = event['student_id']
        for answer in event['answers']:
            concepts = answer['concept_tags']
            is_correct = answer['is_correct']
            
            for concept in concepts:
                # Load current probability
                p_l = load_mastery_from_pg(student_id, concept)
                
                # Apply BKT formulas
                p_l_updated = apply_bkt(p_l, is_correct)
                
                # Commit update
                save_mastery_to_pg(student_id, concept, p_l_updated)
                
        # 3. Publish mastery update event
        publish_mastery_update(student_id)
        ch.basic_ack(delivery_tag=method.delivery_tag)
        
    except Exception as e:
        logger.error(f"Error handling event: {e}")
        ch.basic_nack(delivery_tag=method.delivery_tag, requeue=True)
```
