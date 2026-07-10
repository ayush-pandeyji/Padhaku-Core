# Audit Log Specifications

This document defines the schema, security rules, storage tiers, and operational processes for the centralized audit logging system within Padhaku-Core.

---

## 1. Overview
The Padhaku-Core **Audit Log** system is an immutable, write-once-read-many (WORM) storage system. It captures every administrative, content creation, publication, revision, and rollback operation across the platform. This log provides the source of truth for compliance auditing, forensic incident investigations, system-wide analytics, and automated system state recovery.

---

## 2. Purpose
The audit logging system ensures:
*   **Accountability**: Every action is traced back to a specific user, agent, or service.
*   **Security**: Unauthorized attempts to publish or modify content trigger security alerts.
*   **Recoverability**: System states can be reconstructed using historical change logs.
*   **Compliance**: The system adheres to national and international data privacy and system logs guidelines (including the DPDP Act and GDPR).

---

## 3. Scope
The audit logging workflow covers:
*   **Log Ingestion Interceptors**: Middlware layers capturing API and system operations.
*   **Log Schema and Structuring**: Standardizing logging parameters across all core modules.
*   **Asynchronous Processing**: Non-blocking delivery using event streaming queues.
*   **Storage and Archiving Policies**: Tiers of log persistence, index structures, and compliance deletion guidelines.

---

## 4. Workflow Diagram
The following Mermaid diagram maps the logging ingestion and archiving pipeline:

```mermaid
graph TD
    A[User/System Action] --> B[API Controller / Internal Service]
    B --> C[Audit Log Interceptor / Middleware]
    
    C --> D[Assemble Audit Log Payload]
    D --> E[Sanitize PII & Sensitive Fields]
    
    E --> F[Publish to Async Queue Kafka/RabbitMQ]
    
    %% Processing Queue
    F --> G[Log Consumer Service]
    
    G --> H[Write to Primary Audit Store MongoDB/WORM]
    G --> I[Write to Search Index Elasticsearch/OpenSearch]
    
    %% Storage Tiering
    H --> J{Log Age > 90 Days?}
    J -->|Yes| K[Export to Warm Store SQL/Compressed DB]
    J -->|No| H
    
    K --> L{Log Age > 1 Year?}
    L -->|Yes| M[Archive to Cold Store AWS S3 Glacier WORM]
    L -->|No| K
    
    M --> N{Log Age > 7 Years?}
    N -->|Yes| O[Execute Compliance Purge Workflow]
    N -->|No| M
```

---

## 5. Audit Logging Fields

Every audit log record must contain the following core fields. Placeholders or empty values are prohibited; if a field does not apply, it must be set to `null` explicitly rather than omitted.

| Field | JSON Key | Data Type | Description / Constraints | Example |
| :--- | :--- | :--- | :--- | :--- |
| **Who** | `actor` | Object | Nested object describing user ID, system ID, role, and authorization scope. | `{"id": "usr_adm_884920", "role": "CONTENT_ADMIN"}` |
| **What** | `event_type` | String | Standard uppercase categorization string. | `"CONTENT_ROLLBACK"` |
| **When** | `timestamp` | String | ISO-8601 formatted UTC timestamp down to milliseconds. | `"2026-07-10T14:25:34.123Z"` |
| **Why** | `reason` | Object | The administrative justification, incident ticket reference, or system triggers. | `{"code": "SPELLING_ERROR", "ticket_id": "tkt_001"}` |
| **Previous**| `previous_state` | Object | Stringified JSON representation of the object *before* modification. Null for creation. | `{"status": "approved", "version": "1.0.0"}` |
| **New** | `new_state` | Object | Stringified JSON representation of the object *after* modification. Null for deletion. | `{"status": "published", "version": "1.0.1"}` |
| **IP** | `client_ip` | String | Client's IPv4 or IPv6 address. | `"192.168.1.150"` |
| **Platform**| `platform` | String | Origin application: `padhaku-portal`, `padhaku-juniors`, `padhaku-admin`. | `"padhaku-admin"` |
| **Action** | `action` | String | API endpoint string or method identifier. | `"/api/v1/content/publish"` |
| **Result** | `result` | Object | Contains execution status (`SUCCESS` or `FAILURE`) and code details. | `{"status": "SUCCESS", "code": 200}` |

---

## 6. Examples and Schemas

### 6.1 Audit Log JSON Schema
This JSON Schema defines the validation rules enforced by the log ingestion validator before logs are written to the database.

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "AuditLogEntry",
  "type": "object",
  "properties": {
    "log_id": { "type": "string" },
    "timestamp": { "type": "string", "format": "date-time" },
    "event_type": { "type": "string" },
    "platform": { "type": "string", "enum": ["padhaku-portal", "padhaku-juniors", "padhaku-admin", "system"] },
    "action": { "type": "string" },
    "actor": {
      "type": "object",
      "properties": {
        "id": { "type": "string" },
        "role": { "type": "string" }
      },
      "required": ["id", "role"]
    },
    "client_ip": { "type": "string" },
    "reason": {
      "type": "object",
      "properties": {
        "code": { "type": "string" },
        "description": { "type": "string" },
        "ticket_reference": { "type": "string" }
      },
      "required": ["code", "description"]
    },
    "previous_state": { "type": ["object", "null"] },
    "new_state": { "type": ["object", "null"] },
    "result": {
      "type": "object",
      "properties": {
        "status": { "type": "string", "enum": ["SUCCESS", "FAILURE"] },
        "code": { "type": "integer" }
      },
      "required": ["status", "code"]
    }
  },
  "required": ["log_id", "timestamp", "event_type", "platform", "action", "actor", "client_ip", "reason", "result"]
}
```

### 6.2 Example Audit Log Record
Here is a real-world audit log record representing the rollback of a chemistry quiz due to typographical errors.

```json
{
  "log_id": "log_889211_abc",
  "timestamp": "2026-07-10T14:25:34.881Z",
  "event_type": "CONTENT_ROLLBACK",
  "platform": "padhaku-admin",
  "action": "/api/v1/content/rollback",
  "actor": {
    "id": "usr_adm_991002",
    "role": "QA_DIRECTOR"
  },
  "client_ip": "203.0.113.195",
  "reason": {
    "code": "TYPO_IN_EXPLANATION",
    "description": "Chemical formula spelling correction from H2O2 to H2O in question 4.",
    "ticket_reference": "inc_90112_chem"
  },
  "previous_state": {
    "content_id": "quiz_chem_valency_04",
    "version": "1.0.5",
    "explanation": "Hydrogen Peroxide (H2O2) is decomposed into water (H2O2) and oxygen."
  },
  "new_state": {
    "content_id": "quiz_chem_valency_04",
    "version": "1.0.4",
    "explanation": "Hydrogen Peroxide (H2O2) is decomposed into water (H2O) and oxygen."
  },
  "result": {
    "status": "SUCCESS",
    "code": 200
  }
}
```

---

## 7. Retention Policies
To balance compliance requirements against database performance and storage costs, Padhaku-Core operates a tiered data retention model:

### 7.1 Hot Storage (0 to 90 Days)
*   **Datastore**: Elasticsearch or OpenSearch.
*   **Purpose**: Real-time searching, operational dashboard rendering, and instant API investigations.
*   **Availability**: Instantaneous query response times.

### 7.2 Warm Storage (91 Days to 1 Year)
*   **Datastore**: Compressed MongoDB collection or PostgreSQL partition table.
*   **Purpose**: Trend analysis, monthly security reports, and compliance lookup.
*   **Availability**: Query responses return within seconds/minutes.

### 7.3 Cold Storage (1 Year to 7 Years)
*   **Datastore**: Encrypted AWS S3 Glacier (configured with Object Lock in Compliance Mode to ensure immutability).
*   **Purpose**: Legal and regulatory compliance.
*   **Availability**: Retrievals require staging and take 3–5 hours.

### 7.4 Deletion and Archival (After 7 Years)
*   Logs exceeding 7 years are automatically deleted.
*   **Privacy Regulation Exemption**: Under GDPR/DPDP rules, user identifiers (`usr_xxx`) remaining inside the log data must be anonymized (hashed or zeroed out) rather than deleted outright if the surrounding log context is required to protect system integrity logs.

---

## 8. Best Practices
1.  **Non-blocking Logging**: Always send logs to the streaming broker (e.g. RabbitMQ/Kafka) asynchronously. The core web request must never hang waiting for the audit log database write to complete.
2.  **Strict Sanitization**: Run regular validation regex checks over log payloads to filter out passwords, private user data, payment tokens, or auth headers (e.g., Bearer keys) before writing to the database.
3.  **WORM Storage Policies**: Ensure that the database user credentials used by the Log Consumer service possess only `INSERT` privileges. No system component, including administrator accounts, should have `UPDATE` or `DELETE` capabilities.
4.  **Log Infrastructure Monitoring**: Create an alert monitoring system for the log queue itself. If the queue size exceeds a threshold, raise warning flags immediately to prevent loss of audit records.

---

## 9. Future Enhancements
*   **Log Verification Chain**: Write daily cryptographic hashes of the audit log database to a private blockchain block, creating mathematically verifiable proof of non-tampering.
*   **Automated Anomaly Correlation**: Build automated scripts matching multiple failures (e.g. 5 failed publishes in 2 minutes) with actor profiles to detect account hijacking.

---

## 10. Common Mistakes
*   **Synchronous Processing**: Writing logs directly to databases inside web request controllers, which blocks execution and increases API latency.
*   **Logging PII / Credentials**: Including raw headers or user emails in the audit payload, violating data protection regulations.
*   **Omitting Failed Events**: Forgetting to log failed actions, leaving a blind spot during security breach investigations.

---

## 11. References
*   [Security and Secrets Management](../security.md)
*   [Content Publishing Process](publishing-process.md)
*   [Content Rollback Process](rollback-process.md)
