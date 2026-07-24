# Contributing Guidelines

Instructions for engineers contributing changes to Padhaku-Core.

---

## 1. Quality Standards
- **TypeScript Strict Mode**: Enforced across all apps.
- **Repository Pattern**: Never execute raw SQL/D1 preparation directly inside route handlers. Mediate queries through Repositories.
- **Dependency Injection**: Use `AIContainer` to resolve engine parameters.

## 2. Test Verification
All pull requests must pass local tests:
```bash
npm run typecheck
npm test
```
