# Logging Architecture

Centralized logging standards for Padhaku-Core.

---

## 1. Format Requirements
All logs must output as structured JSON objects:
```json
{
  "timestamp": "2026-07-09T23:05:00Z",
  "level": "INFO",
  "service": "quiz-agent",
  "message": "Generated quiz successfully",
  "correlation_id": "req-98f98a21-98cc"
}
```
