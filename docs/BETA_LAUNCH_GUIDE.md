# Private Beta Launch Guide

Operations roadmap for the private beta release.

---

## 1. Beta Configuration
- Limit registration keys to pre-approved university pilot accounts.
- Enforce feature flags:
  - `enableAiTutor`: `true`
  - `enableVisualPlanner`: `false` (in staging evaluation)

## 2. Telemetry and Bug Logging
- Use the feedback endpoint:
  - `POST /api/v1/beta/feedback`
- Review submitted issues directly inside the Admin console panel.
