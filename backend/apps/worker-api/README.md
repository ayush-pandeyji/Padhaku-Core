# Padhaku-Core API Gateway Worker

This is the primary production-ready API Worker for Padhaku-Core. It is built using the **Hono** framework with strict **TypeScript**, running on the serverless **Cloudflare Workers** runtime.

## Project Structure

The project implements a horizontal **Layered Clean Architecture** that separates HTTP and database infrastructure from business logic:

```
backend/apps/worker-api/
├── src/
│   ├── config/          # Configuration loaders and Zod env validations
│   ├── middleware/      # Global cross-cutting Hono middleware (auth, logging, etc.)
│   ├── routes/          # Route group definitions mounting controllers
│   ├── controllers/     # Controller handlers (converts HTTP requests to domain calls)
│   ├── services/        # Pure service layer containing business logic
│   ├── repositories/    # Interfaces and concrete data storage adapters (D1, R2, KV)
│   ├── validators/      # Custom Zod validator middleware factories
│   ├── schemas/         # Shared Zod schemas (request bodies, query params)
│   ├── modules/         # Modular feature groups (users, content, etc.)
│   ├── types/           # Type definitions (domain models, Env bindings)
│   ├── utils/           # Side-effect-free pure utility functions
│   ├── lib/             # Third-party SDK wrappers and system clients
│   └── index.ts         # Worker entry point bootstrapping Hono
├── tests/               # Unit, integration, and flow test suites
├── package.json         # Dependencies and scripts
├── tsconfig.json        # Strict TypeScript compiler options
├── wrangler.jsonc       # Wrangler environment and bindings configurations
├── .dev.vars.example    # Local secrets template
└── .gitignore           # Ignored git files
```

## Getting Started

### 1. Install Dependencies
Run the following command at the root of `backend/apps/worker-api/`:
```bash
npm install
```

### 2. Configure Environment Secrets
Create a `.dev.vars` file for local development by copying the example:
```bash
cp .dev.vars.example .dev.vars
```
Populate the values inside `.dev.vars` with your development keys.

### 3. Run Locally
To run the Miniflare local development server:
```bash
npm run dev
```

### 4. Running Quality Check Tools
- **TypeScript Typecheck**:
  ```bash
  npm run typecheck
  ```
- **Linting check**:
  ```bash
  npm run lint
  ```
- **Formatting**:
  ```bash
  npm run format
  ```
- **Running Tests**:
  ```bash
  npm run test
  ```

### 5. Deploying to Cloudflare
Deploy the Worker to your Cloudflare account:
```bash
npm run deploy
```
