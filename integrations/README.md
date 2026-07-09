# External Service Integrations

This directory details configuration parameters, endpoints, and credentials guides for external integrations.

---

## 1. Integration Index
- [hermes/](hermes/README.md): Hermes agent runner.
- [gemini/](gemini/README.md): Google Gemini LLM API.
- [telegram/](telegram/README.md): Telegram Bot communication.
- [github/](github/README.md): Webhooks and CI pipelines.
- [cloudflare/](cloudflare/README.md): CDN, DNS, and Edge workers.
- [email/](email/README.md): SMTP and transactional mail.
- [storage/](storage/README.md): File storage buckets (S3, GCS).

---

## 2. Standards
- Run API connections through configuration wrappers inside `shared/`.
- Handle network connection dropouts using standard retry rules.
