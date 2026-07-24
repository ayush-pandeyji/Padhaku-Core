# Production Architecture

This document describes the high-performance, edge-optimized production architecture of **Padhaku-Core** built on Cloudflare Workers.

---

## 1. Physical Topology

All core modules are packaged and executed directly on the Cloudflare edge, bypassing standard server hosting requirements.

```
       Global Edge CDN Routing
                 │
      ┌──────────┴──────────┐
      │   Cloudflare WAF    │
      └──────────┬──────────┘
                 │
     ┌───────────┴───────────┐
     │  Worker API Node V8   │
     └─────┬───────────┬─────┘
           │           │
     ┌─────┴─────┐   ┌─┴─────────┐
     │ D1 (SQL)  │   │ R2 Object │
     └───────────┘   └───────────┘
```

---

## 2. Infrastructure Bindings
- **D1 SQL Database (`DB`)**: Handles relational storage for assignments, student metrics, and course tables.
- **R2 Bucket (`BUCKET`)**: Serves as the object storage driver for PDFs and media attachments.
- **KV Store (`KV`)**: Acts as a caching driver for session payloads and feature flags.
