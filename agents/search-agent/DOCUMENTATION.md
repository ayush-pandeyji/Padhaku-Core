# Search Agent Documentation

This documentation covers the system configuration, index synchronization methods, and operational troubleshooting for the **Search Agent**.

---

## 1. Architectural Overview

The Search Agent runs a worker thread listening to changes in the database schema or the publisher-agent output. It builds structured Meilisearch update batches to ensure search parity.

```mermaid
sequenceDiagram
    participant DB as PostgreSQL DB
    participant SA as Search Agent
    participant MS as Meilisearch Cluster
    participant Client as Web App Client

    DB->>SA: DB Commit (INSERT/UPDATE/DELETE)
    SA->>SA: Sanitize and Structure Document
    SA->>MS: Send Index Batch (POST /indexes/content/documents)
    MS-->>SA: Acknowledge Task ID
    Note over MS: Process Task Asynchronously
    Client->>MS: Search Request (GET /indexes/content/search)
    MS-->>Client: Returns Hits + Highlights (Time: <15ms)
```

---

## 2. Synchronization and Indexing Strategies

### 2.1 Real-Time Synchronization Loop
To minimize Meilisearch indexing latency:
1. The PostgreSQL DB fires transactional notifications via `LISTEN/NOTIFY` (or via Kafka change-data-capture (CDC) pipelines using Debezium).
2. The Search Agent consumes these events, filters irrelevant columns, formats text blocks, and buffers them.
3. Every 2 seconds, the buffer flushes documents to Meilisearch using the batch update endpoints:
   - **Endpoint**: `POST /indexes/padhaku_content/documents`
   - **Deletions**: If a content item is deleted, the agent triggers `POST /indexes/padhaku_content/documents/delete-by-ids`.

---

## 3. Operational Procedures

### 3.1 Deployment Configurations
- **Meilisearch Storage**: Uses high-speed NVMe storage. Memory is configured to cache search indexes (RAM allocation at least 2x the index size).
- **Cluster setup**: 3-node Meilisearch cluster (1 primary writer, 2 read replicas) to ensure search availability during heavy indexing periods.

### 3.2 CLI and Diagnosis Commands
- **Check Task Status in Meilisearch**:
  ```bash
  curl -H "Authorization: Bearer $MEILI_MASTER_KEY" http://meilisearch:7700/tasks/12
  ```
- **Trigger Index Reconstruction**:
  If index corruption is suspected, rebuild it:
  ```bash
  python -m search_agent.cli rebuild-index --collection padhaku_content
  ```

---

## 4. Error Handling & Retry Strategy

### 4.1 Meilisearch Outage / Failures
- **Exceptions**: `MeiliSearchConnectionError`, `MeiliSearchTimeoutError`.
- **Handling**:
  - The Sync worker buffers events locally using SQLite (`/var/data/search-agent/sync_cache.db`).
  - When Meilisearch returns a connection error, indexing requests pause, and the system attempts to reconnect.
  - Once connection is restored, SQLite records are read and re-played in chronological order.

### 4.2 Index Task Failures
- When Meilisearch fails to index a specific document batch (e.g., due to schema mapping collisions):
  - The task status returns `failed` with error codes (e.g. `invalid_document_id`).
  - The Search Agent logs the failure with severity `CRITICAL` and extracts the offending document IDs to send to the dead-letter cache for inspection.

---

## 5. Implementation Walkthrough
Indexing update function skeleton:
```python
def sync_postgres_to_meilisearch(db_records):
    documents_to_index = []
    
    for record in db_records:
        # Sanitize data and remove sensitive fields
        doc = {
            "id": f"doc-{record.id}",
            "title": record.title,
            "content": sanitize_markdown(record.body),
            "subject": record.subject,
            "grade_level": record.grade_level,
            "created_at": int(record.created_at.timestamp())
        }
        documents_to_index.append(doc)
        
    try:
        # Commit to Meilisearch
        task = client.index('padhaku_content').add_documents(documents_to_index)
        logger.info(f"Indexing task submitted. Task ID: {task.task_uid}")
        
    except MeiliSearchConnectionError as e:
        logger.error(f"Meilisearch connection error. Caching records for retry: {e}")
        cache_records_locally(documents_to_index)
        trigger_reconnect_loop()
```
