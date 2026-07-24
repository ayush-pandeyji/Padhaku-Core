# Performance Optimization Guide

Techniques used to guarantee sub-second latency at the Edge.

---

## 1. Caching
- **KV Namespace**: Caches search results and syllabus lists to reduce D1 read latency.
- **AI Gateway Cache**: Prevents duplicate LLM prompt executions by matching cache keys.

## 2. Cold-Start Optimizations
- Strict import tree validation keeps the compiled Worker script package size below 1 MB.
- Bypasses external HTTP requests by maintaining local dependency mapping.
