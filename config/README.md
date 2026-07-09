# Configuration Portal

The **config** directory handles settings, feature flags, and environment configurations.

---

## 1. Hierarchy Rules
Runtime settings use this override sequence:
`Defaults Config -> Environment Variables -> CLI Parameters`

---

## 2. Secrets Rules
**NEVER commit API keys or credentials here**. Use `config/.env.example` as a template for local variables.
