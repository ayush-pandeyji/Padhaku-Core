# System Overview

> **Scope:** High-level map of Padhaku-Core and every connected product, client, and external service in the Padhaku Education Ecosystem.

---

## Diagram

```mermaid
flowchart LR
    subgraph Clients["Client Applications"]
        Portal["Padhaku Portal\n(Web)"]
        Juniors["Padhaku Juniors\n(Web)"]
        Mobile["Mobile Apps\n(iOS / Android)"]
        Future["Future Products\n(TBD)"]
    end

    subgraph Core["Padhaku-Core (Central AI Platform)"]
        direction TB
        API["Core API\n(Hono / Workers)"]
        Agents["AI Agent Layer\n(Hermes Framework)"]
        Pipeline["Content Pipeline\n(Review & Publish)"]
        API --> Agents
        Agents --> Pipeline
    end

    subgraph CloudflareEdge["Cloudflare Edge Infrastructure"]
        WAF["WAF & DDoS\nProtection"]
        D1["D1 Databases\n(SQLite at Edge)"]
        R2["R2 Object Storage\n(Media & Exports)"]
        KV["KV Store\n(Sessions & Cache)"]
    end

    subgraph ExternalServices["External Services"]
        Gemini["Google Gemini AI\n(LLM Provider)"]
        GitHub["GitHub\n(CI/CD & Source)"]
        SMTP["Email / SMTP\n(Notifications)"]
    end

    Portal -->|"HTTPS REST"| WAF
    Juniors -->|"HTTPS REST"| WAF
    Mobile -->|"HTTPS REST"| WAF
    Future -.->|"HTTPS REST"| WAF

    WAF --> API

    API --> D1
    API --> R2
    API --> KV

    Agents -->|"Gemini API"| Gemini
    Pipeline -->|"Webhook"| SMTP

    GitHub -->|"Wrangler Deploy"| Core
```

---

## Explanation

The system overview captures the **three-tier relationship** between consumers, the platform core, and infrastructure.

**Client Applications** — Padhaku Portal (the primary teacher and admin interface), Padhaku Juniors (the student-facing product), and native mobile apps are the primary consumers of the platform API. All traffic from these clients enters through the Cloudflare WAF layer, which provides DDoS mitigation and bot protection before any request reaches application logic.

**Padhaku-Core** is the single source of truth for all AI-generated educational content in the ecosystem. The platform is structured into three internal layers: the **Core API** (built on Hono running on Cloudflare Workers) handles authentication, routing, and request validation; the **AI Agent Layer** (orchestrated by the Hermes framework) executes content generation, validation, and enrichment tasks; and the **Content Pipeline** manages the lifecycle of content from generation through human review to publication.

**Cloudflare Edge Infrastructure** underpins every data operation. Cloudflare D1 provides relational SQLite databases at the edge for structured data; R2 provides object storage for media assets and bulk exports; KV provides low-latency key-value storage for session tokens, feature flags, and computed caches.

**External Services** include Google Gemini AI as the LLM provider for all agent inference tasks, GitHub for source control and CI/CD (via GitHub Actions and Wrangler), and SMTP for transactional notification delivery.

---

## Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| All clients share one API | Single platform endpoint simplifies auth, rate-limiting, and versioning |
| Cloudflare WAF at the edge | Zero-latency DDoS protection without a separate reverse proxy tier |
| Gemini AI as sole LLM | Standardised prompt engineering and cost management through one provider |
| CI/CD via Wrangler | Cloudflare-native deployment eliminates third-party orchestration for Workers |

---

## Related Documents

- [Agent Architecture](./agent-architecture.md)
- [Deployment Architecture](./deployment-architecture.md)
- [Cloudflare Topology](./cloudflare-topology.md)
- [API Architecture](./api-architecture.md)
- [← Diagrams Index](./README.md)
