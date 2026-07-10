# Magazine Agent Operational Documentation

This document describes the operational rules, logs, metrics, troubleshooting procedures, and future improvements for the **Magazine Agent**.

---

## 1. Error Handling & Troubleshooting
The compilation system isolates errors to prevent partial/corrupt outputs from deploying.

| Error Code | Trigger Condition | Recommended Resolution |
| :--- | :--- | :--- |
| `ERR_PDF_RENDER_FAILED` | Weasyprint exits with non-zero status. | Inspect HTML syntax; check for unclosed div blocks or missing fonts. |
| `ERR_MISSING_NEWS_ARTICLE`| Referenced daily news ID does not exist in db. | Validate request payload references; execute database integrity checks. |
| `ERR_UPLOAD_TIMEOUT` | Storage upload takes > 30 seconds. | Check storage network bandwidth; verify IAM role permissions. |
| `ERR_LAYOUT_OVERFLOW` | CSS margins force text elements out of page boundaries.| Inspect page-split metrics; review input article text sizes. |

---

## 2. Retry Strategy
- **PDF Compilation**: Retried once if compilation errors out due to minor system bottlenecks.
- **Storage Upload**: Uses Exponential Backoff with Jitter:
  - Base delay = `3s`, max retries = `3`.
- **Dead Letter Queue (DLQ)**: Failing compilations write standard failure dumps containing layout files to `s3://padhaku-debug/magazine-compile-failures/` for manual debugging.

---

## 3. Logging Strategy
Standard output logs map execution checkpoints.

### Structured Log Layout
```json
{
  "timestamp": "2026-07-10T14:05:00.123Z",
  "level": "INFO",
  "correlation_id": "req-98f98a21-98cc",
  "agent": "magazine-agent",
  "issue": "2026-06",
  "message": "Starting HTML compilation to PDF",
  "meta": {
    "total_articles": 45,
    "template_version": "v1.2.0"
  }
}
```

---

## 4. Metrics & KPIs
Runtimes track:
- **Generation Time**: Target compilation time $\le 90$ seconds.
- **Failures**: Compile failure rate $\le 1\%$.
- **PDF Size Efficiency**: Target average file size $\le 15$ MB (compressed).
- **Referential Integrity Pass Rate**: $100\%$ check accuracy required before deployment.

---

## 5. Future Improvements
- **Automated AI Editorial Drafts**: Using LLMs to outline the initial editorial commentary text draft by analyzing the month's summary statistics.
- **Interactivity Enhancements**: Generating hyperlinked chapters, embedded audio read-aloud sections, and scan-to-test QR codes.
- **Incremental PDF Builds**: Caching compiled page chunks to build the magazine in real-time, reducing monthly-end system workloads.
