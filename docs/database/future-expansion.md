# Future Expansion — Padhaku-Core Database

This document outlines the database scalability plan and technological migration pathways as the Padhaku Education Ecosystem scales to millions of active users.

---

## Architectural Growth Roadmap

As user traffic, content ingestion volumes, and analytical needs increase, the database layer must evolve beyond a single Cloudflare D1 instance.

```
┌────────────────────────────────────────────────────────┐
│                        D1 Core                         │
│                    (Relational metadata)               │
└────────────────────────────────────────────────────────┘
         │                         │                  │
         ▼                         ▼                  ▼
┌────────────────┐        ┌────────────────┐   ┌──────────────┐
│   Vectorize    │        │  Hyperdrive /  │   │  KV Cache    │
│  (Embeddings)  │        │   Postgres     │   │ (Hot reads)  │
└────────────────┘        └────────────────┘   └──────────────┘
```

---

## Scalability Technologies

### 1. Cloudflare Vectorize (Semantic Search & Dedup)
Cloudflare D1 is a relational SQLite engine and does not support native vector operators (HNSW/IVFFlat).
- **Strategy**: Integrate Cloudflare Vectorize as the primary vector store.
- **Pipeline**: When the *Quiz Agent* creates a question, the *Embeddings Agent* generates a 768-dimension vector (using Gemini Embeddings API) and uploads it to Vectorize.
- **Dedup Checks**: The *Duplicate Checker* queries Vectorize for nearest neighbors (`vectorSearch`) to find semantic duplicates before writing to D1.

### 2. Cloudflare Hyperdrive (Transition to Postgres)
If relational constraints, transaction rates, or dataset size (exceeding D1 limits) require migrating away from SQLite:
- **Strategy**: Migrate the primary database to Postgres (e.g., Neon, Supabase, or AWS RDS).
- **Hyperdrive Integration**: Use Cloudflare Hyperdrive to establish low-latency connection pooling and edge-caching configurations. Workers query the Postgres backend through Hyperdrive bindings, maintaining edge performance.

### 3. Cache-Aside Pattern with Cloudflare KV
For highly requested, read-heavy resources (such as curriculum definitions, active study planners, or user profiles):
- **Mechanism**:
  1. Worker receives request for resource `X`.
  2. Worker queries Cloudflare KV namespace `PADHAKU_CACHE`.
  3. If cache hit: return cached JSON immediately.
  4. If cache miss: query D1 database, write results to KV with a defined TTL (Time-to-Live), and return to user.

### 4. Read Replicas & Global Distribution
When Cloudflare D1 supports active-active or active-passive global replication:
- **Strategy**: Configure read replicas in regional centers (e.g., South Asia, North America, Europe) to achieve <10ms database read operations globally.
- **Write Routing**: Write operations are routed back to the primary database region, while reads are served from regional read replicas.

---

## Related Documents

- [Database Blueprint (README)](./README.md)
- [Cloudflare D1 Guidelines](./cloudflare-d1-guidelines.md)
- [Database Domain Architecture](./domains.md)
- [Indexing Strategy](./indexing-strategy.md)
- [Multi-Platform Support](./multi-platform-support.md)
- [Audit Strategy](./audit-strategy.md)

## References

- [Cloudflare Vectorize Documentation](https://developers.cloudflare.com/vectorize/)
- [Cloudflare Hyperdrive Documentation](https://developers.cloudflare.com/hyperdrive/)
- [Cloudflare KV Documentation](https://developers.cloudflare.com/kv/)

