# Distributed Tracing Strategy — Padhaku-Core Observability

This document details the distributed tracing strategy for tracking request propagation and execution performance across the Padhaku Education Ecosystem.

---

## Tracing Architecture

Distributed tracing allows developers to follow a request's path from a user click on Padhaku Portal or Padhaku Juniors, through the core routing middleware, down to database transactions, object storage calls, and AI model generation endpoints.

```
[Client Request]
       │
       ▼ (Generates trace_id)
┌────────────────────────────────────────┐
│             Hono Router                │
└────────────────────────────────────────┘
       │
       ├─> [Span: JWT Auth Verify]
       │
       ├─> [Span: Rate Limit Check]
       │
       ├─> [Span: Database Query] (D1 query)
       │
       └─> [Span: AI Agent Execution] ──> [Span: Gemini API Call]
```

---

## Trace Context propagation

Every incoming request generates a standard trace context that is propagated through the request headers and Hono execution variables:

- `X-Trace-ID`: A unique 128-bit hexadecimal string identifying the entire request chain.
- `X-Span-ID`: A unique 64-bit hexadecimal string identifying a specific unit of work (span) within the request.
- `X-Parent-Span-ID`: The ID of the span that triggered the current operation.

### Propagating context inside Hono
```typescript
import { Context } from 'hono';

export const traceMiddleware = async (c: Context, next: () => Promise<void>) => {
  const traceId = c.req.header('X-Trace-ID') || crypto.randomUUID();
  const parentSpanId = c.req.header('X-Span-ID');
  
  c.set('traceId', traceId);
  c.set('parentSpanId', parentSpanId);
  
  await next();
};
```

---

## Instrumenting Key Spans

To construct accurate trace timelines, spans must capture start times, end times, execution status, and resource-specific attributes:

### 1. Database Queries (D1)
- **Attributes**: `db.system = sqlite`, `db.statement`, `db.operation`, `db.latency_ms`.
- **Instrumentation**: Wrap the repository query calls in a trace wrapper to record duration.

### 2. AI Model Inferences (Gemini)
- **Attributes**: `ai.provider = google`, `ai.model`, `ai.prompt_tokens`, `ai.completion_tokens`, `ai.latency_ms`.
- **Instrumentation**: Track execution duration for model generation and parsing blocks.

### 3. Object Storage Operations (R2)
- **Attributes**: `r2.bucket`, `r2.operation = put|get`, `r2.key`, `r2.file_size_bytes`.

---

## Log Correlation

To ensure traces are highly actionable during debugging, all structured application log entries written to D1/R2 must include the active `trace_id`. This allows developers to query a single `trace_id` and view every matching log line across all systems.

---

## Performance Profiling

Spans that exceed the target SLA trigger latency warnings:
- **API Request (General)**: Warning if latency > 200ms.
- **Database read (D1)**: Warning if query duration > 50ms.
- **AI model generation**: Warning if model response time > 5000ms.
- Slow traces are exported to external tracing backends (such as Jaeger or Zipkin) via OpenTelemetry collectors.
