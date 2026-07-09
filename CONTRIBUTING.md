# Contributing to Padhaku-Core

Welcome to **Padhaku-Core**, the central brain of the Padhaku Ecosystem. As this is a private, proprietary repository, all contributions must strictly adhere to the guidelines set forth in this document.

---

## 1. Prerequisites
Before contributing, ensure that you have:
- Signed the Padhaku Non-Disclosure Agreement (NDA).
- Configured your Git identity with your company/approved email address.
- Read and understood the core repository architecture and standards.

---

## 2. Branching Strategy
We use a structured branch naming convention to keep the git history clean and understandable:

- `main` — Production-ready release branch. Only direct releases and hotfixes are merged here.
- `develop` — Integration branch for features. All active development branches merge here.
- `feature/<ticket-id>-<short-description>` — For new features or infrastructure additions.
- `bugfix/<ticket-id>-<short-description>` — For bug fixes.
- `hotfix/<ticket-id>-<short-description>` — For critical production hotfixes.
- `docs/<short-description>` — For documentation-only changes.
- `refactor/<short-description>` — For non-functional code changes and improvements.

---

## 3. Commit Message Format (Conventional Commits)
Commit messages must follow the [Conventional Commits specification](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[body]

[footer(s)]
```

### Allowed Types:
- `feat`: A new feature (e.g., `feat(quiz-agent): add difficulty calibration logic`)
- `fix`: A bug fix (e.g., `fix(validators): patch date bounds checking`)
- `docs`: Documentation-only changes (e.g., `docs(security): clarify api-key rotation`)
- `style`: Changes that do not affect the meaning of the code (white-space, formatting, etc.)
- `refactor`: A code change that neither fixes a bug nor adds a feature
- `perf`: A code change that improves performance
- `test`: Adding missing tests or correcting existing tests
- `chore`: Changes to the build process, auxiliary tools, or library dependencies
- `ci`: Changes to CI/CD configuration files and scripts

---

## 4. Pull Request Process
1. **Branch**: Create a new branch off `develop` following the branching guidelines.
2. **Develop**: Make changes, ensuring you follow formatting guidelines, and add tests.
3. **Document**: If your changes introduce new files or structure, update the corresponding `README.md` and `docs/repository-structure.md`.
4. **Local Checks**: Ensure all local tests pass and standard lint checks are green.
5. **Submit PR**: Open a PR targeting `develop`. Fully complete the [PR Template](.github/pull_request_template.md).
6. **Code Review**: At least one senior core engineer must approve the PR.
7. **Merge**: Once approved and CI is green, the PR will be squash-merged into `develop`.

---

## 5. Coding Standards & Principles
- **No Hardcoded Secrets**: Secrets and credentials must strictly be managed via environment variables. Use `config/.env.example` as a template.
- **Documentation First**: No undocumented structures are permitted. Every directory must contain a `README.md` explaining its purpose and contents.
- **Modular Design**: Keep code decoupled and organized inside domain boundaries.
- **Type Safety**: Use type hints (Python) or TypeScript types (Node.js) for all interfaces, parameters, and return types.
