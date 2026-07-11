# Utils Directory

## Purpose
Provides pure utility helper functions that are side-effect-free and can be reused globally.

## Responsibilities
- Handling date/time formatting, parsing, and arithmetic.
- Implementing crypto operations (tokens, hashes, encryption) using the native Web Crypto API.
- Assisting in offset/cursor pagination calculations.

## Allowed Dependencies
- Standard TypeScript libraries.
- No project-specific components (e.g. services, config, database models) are allowed.

## Coding Rules
- Every utility file should be named by concern (e.g. `crypto.utils.ts`, `date.utils.ts`).
- Utility functions must be pure, with zero side effects, making them extremely fast to execute and simple to test.
