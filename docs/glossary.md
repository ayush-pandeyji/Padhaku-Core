# Glossary — Padhaku-Core

This glossary defines the core terminology, architectural concepts, and technology stack components used across the Padhaku Education Ecosystem.

---

## Technical Terms

### Padhaku-Core
The central AI orchestrator and repository that serves as the brain for the Padhaku Education Ecosystem. It is implementation-independent, documentation-first, and defines the schemas, workflows, and prompts for all content generation and validation.

### Hermes Agent Framework
The custom, lightweight, Cloudflare-native agent orchestration framework built to coordinate the 19+ specialized AI agents within the Padhaku ecosystem. It runs efficiently within Cloudflare Workers' memory and CPU limits.

### Cloudflare Workers
A serverless edge compute platform that runs TypeScript/JavaScript code on Cloudflare's global network, offering low-latency, cold-start-free execution.

### Cloudflare D1
Cloudflare's serverless, edge-compatible relational database built on SQLite. It is used as the primary relational store for user, curriculum, content, and pipeline metadata.

### Cloudflare R2
A zero-egress cost object storage service (S3-compatible) used for storing larger content assets like PDFs, images, revision notes, and database backups.

### Cloudflare KV
A globally distributed, eventually consistent key-value store used for low-latency caching, user sessions, rate limiting counters, and feature flags.

### Hono
An ultra-fast, lightweight web framework designed for Cloudflare Workers and other edge runtimes, providing type-safe routing and middleware support.

---

## Domain Terms

### Padhaku Portal
The primary educational platform tailored for college and university students, offering advanced mock tests, homework helpers, study planners, and revision notes.

### Padhaku Juniors
The educational platform tailored for K-12 students, focusing on foundation building, interactive quizzes, and child-safe content validation.

### DPP (Daily Practice Problem)
A set of practice questions generated daily for students, tailored to their current learning path and difficulty levels.

### Content Lifecycle Pipeline
The multi-stage automated workflow that content (such as quiz questions) passes through:
`REQUESTED` → `GENERATING` → `VALIDATING` → `DEDUP_CHECK` → `REVIEW_QUEUE` → `APPROVED/REJECTED` → `PUBLISHING` → `PUBLISHED`.

---

## Agent Roles

### Quiz Agent
Generates high-quality multiple-choice questions matching specific curriculum topics and difficulty settings.

### Content Validator Agent
Performs automated verification on AI-generated content to check for structural correctness, factual accuracy, and alignment with target schemas.

### Duplicate Checker Agent
Runs semantic and exact-match searches to ensure newly generated content is not duplicate or overly similar to existing database items.

### Publisher Agent
Orchestrates the final publishing of approved educational assets to the consumer-facing platforms.
