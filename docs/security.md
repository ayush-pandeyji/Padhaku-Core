# Security Blueprint

This document details security guidelines for secrets, API authentication, and environment data in **Padhaku-Core**.

---

## 1. Secrets Management Policy
- **No Hardcoded Secrets**: Under no circumstances should API keys, access keys, database passwords, or private keys be committed to version control.
- **Environment Separation**: Distinct secret sets are maintained for `development`, `staging`, and `production`.
- **Rotations**: API keys for external LLM connectors (Gemini, Claude) and database configurations must be rotated every 90 days.

---

## 2. Authentication Protocol
- **Service-to-Service Auth**: Padhaku Portal and Padhaku Juniors connect using JWT tokens signed by the auth issuer.
- **API Keys**: Internal cron jobs and CLI scripts access the system using authorization keys provided through environment variables.
- **Access Control**: Roles follow least-privilege principles (read-only access for analytics, read-write for publisher agents).
