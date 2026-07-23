# Lib Directory

## Purpose
Contains custom client instances, third-party library wrappers, and adapters for external APIs (e.g. Gemini, Hermes).

## Responsibilities
- Wrapping API integrations into clean, reusable client patterns.
- Managing low-level connection properties or request headers required by third-party systems.

## Allowed Dependencies
- Low-level network fetch calls.
- External NPM SDK modules (if compatible with Cloudflare Workers).

## Coding Rules
- Do not bury integrations deep inside services—abstract client setups here.
- Standardize communication (e.g. using specific HTTP fetch configurations) within clients.
- Provide simple mock points for unit testing.
