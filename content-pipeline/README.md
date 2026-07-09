# Content Lifecycle Pipeline

This document details the Padhaku-Core AI content processing pipeline.

---

## 1. Lifecycle Workflow

```
┌──────────────┐
│  1. Generate │  -> AI Agent creates draft content
└──────┬───────┘
       │
┌──────▼───────┐
│  2. Validate │  -> Content Validator checks format/schema
└──────┬───────┘
       │
┌──────▼───────┐
│ 3. Duplicate │  -> Duplicate Checker scans vector database
└──────┬───────┘
       │
┌──────▼───────┐
│  4. Quality  │  -> Scoring formulas grade output
└──────┬───────┘
       │
┌──────▼───────┐
│  5. Review   │  -> Flagged content held for admin review
└──────┬───────┘
       │
┌──────▼───────┐
│  6. Publish  │  -> Publisher Agent pushes to databases
└──────┬───────┘
       │
┌──────▼───────┐
│ 7. Analytics │  -> Student responses track generation performance
└──────────────┘
```

---

## 2. System States
Content items must transition across defined status values:
`draft` -> `validating` -> `review` -> `approved` -> `published` -> `archived`
