# Duplicate Checker Agent Documentation

This document provides a deep architectural and operational overview of the **Duplicate Checker Agent** in Padhaku-Core.

---

## 1. Architectural Overview

The Duplicate Checker Agent works asynchronously to filter candidate content. It generates a high-dimensional vector representation of the text and runs a nearest-neighbor query in the vector database.

```mermaid
sequenceDiagram
    participant Pipeline as Content pipeline
    participant DC as Duplicate Checker Agent
    participant Embed as Embedding API (OpenAI/Local)
    participant Qdrant as Qdrant Vector DB
    participant DB as SQL Database

    Pipeline->>DC: Request De-duplication (content_payload)
    DC->>Embed: POST /embeddings (Payload text)
    Embed-->>DC: Vector representation (1536 float array)
    DC->>Qdrant: Search (vector, limit=5, threshold=0.70)
    Qdrant-->>DC: Return matches & similarity scores
    alt Score >= 0.85
        DC->>DB: Log Duplicate State (BLOCKED)
        DC-->>Pipeline: Return "Duplicate" (Fail)
    else 0.70 <= Score < 0.85
        DC->>DB: Log Borderline State (PENDING_HUMAN_REVIEW)
        DC-->>Pipeline: Return "Near-Duplicate" (Needs Review)
    else Score < 0.70
        DC->>Qdrant: Upsert new vector (payload + metadata)
        DC-->>Pipeline: Return "Unique" (Pass)
    end
```

---

## 2. Decision Logic and Mathematical Bounds

The agent uses **Cosine Similarity** to gauge text similarity. This method is effective because it evaluates the angle between vectors rather than magnitude, neutralizing the impact of document length.

### Threshold Bands Detail:
- **Upper Bound ($S \ge 0.85$ - Auto-Reject)**: Matches of this scale are structurally identical questions with minor whitespace variations or variable renames (e.g., changing $x$ to $y$). These are blocked automatically.
- **Middle Bound ($0.70 \le S < 0.85$ - Review Required)**: Indicates near-duplicates that share similar concept layouts but may use slightly different wording, values, or target goals. These are routed to the human-in-the-loop review queue to determine if they provide distinct educational value.
- **Lower Bound ($S < 0.70$ - Auto-Pass)**: The content is semantically distinct and qualifies as unique.

---

## 3. Operational Procedures

### 3.1 Vector Database Schema Maintenance
Indices are segregated by subject/curriculum nodes using Qdrant *payload filtering* to prevent cross-subject collisions (e.g., preventing a Physics question about velocity vector math from colliding with a Mathematics question on vector spaces).

- **Payload Filter structure**:
  ```json
  {
    "filter": {
      "must": [
        { "key": "subject", "match": { "value": "Physics" } }
      ]
    }
  }
  ```

### 3.2 CLI and Diagnosis Commands
- **Check connection status to Qdrant cluster**:
  ```bash
  curl http://qdrant-server:6333/readyz
  ```
- **Perform manual search queries via python script**:
  ```bash
  python -m duplicate_checker.search --text "What is photosynthesis?" --subject "Biology"
  ```

---

## 4. Error Handling & Retry Strategy

### 4.1 Embedding API Failure
If the external embedding service is offline or rate-limited:
- **Fallback**: The agent retries 3 times using exponential backoff ($2^n$ seconds).
- **Secondary Fallback**: If the external API remains unavailable, the agent falls back to a lightweight local model (`all-MiniLM-L6-v2`) to generate temporary embeddings, logging a warning status.

### 4.2 Database Outages
- If Qdrant is unreachable:
  - The request is put on hold.
  - The agent emits a system warning notification.
  - Payloads are written to a backup cache in PostgreSQL to be indexed retroactively once connectivity is restored.

---

## 5. Implementation Walkthrough

The primary execution block:
```python
def check_for_duplicates(candidate):
    text = candidate.text_to_embed
    subject = candidate.metadata.subject
    
    # 1. Obtain vector embedding
    embedding_vector = generate_embeddings(text)
    
    # 2. Query Qdrant with filter constraints
    search_results = qdrant_client.search(
        collection_name="padhaku_content",
        query_vector=embedding_vector,
        query_filter=Filter(must=[FieldCondition(key="subject", match=MatchValue(value=subject))]),
        limit=3
    )
    
    # 3. Analyze matches against cosine similarity limits
    if not search_results:
        save_to_vector_db(candidate.content_id, embedding_vector, candidate.metadata)
        return "Unique", 0.0
        
    highest_score = search_results[0].score
    if highest_score >= 0.85:
        return "Duplicate", highest_score
    elif highest_score >= 0.70:
        return "Near-Duplicate", highest_score
        
    save_to_vector_db(candidate.content_id, embedding_vector, candidate.metadata)
    return "Unique", highest_score
```
