# Observability & Monitoring Alerts Reference

Standard alerts triggered by search and AI engine log events.

## Performance Alerts
- **High Search Latency**: Triggered when `PerformanceMonitor` log records average execution time > 1500ms.
- **Cache Health Warning**: Triggered when the search cache hit rate drops below 15% over a 1-hour sliding window.

## AI Quality Alerts
- **Low Quality Content**: Emitted by `NotesEngine` when a generated note's quality score falls below the `CONTENT_QUALITY_THRESHOLD` setting (default: `0.7`).
- **Gemini Service Failures**: Prompted when standard fetch responses return HTTP errors (e.g., rate limits `429` or validation `400`).

## Infrastructure Alerts
- **KV Store Fail-Open**: Alerts when the KV rate-limiter fallback mechanism is activated due to a connection or read failure.
