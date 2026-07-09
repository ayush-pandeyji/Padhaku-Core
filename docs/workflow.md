# Content Lifecycle Workflow

This document describes the step-by-step lifecycle of AI-generated content in **Padhaku-Core**.

---

## 1. Workflow Pipeline

```
 ┌──────────┐      ┌──────────┐      ┌──────────┐      ┌──────────┐
 │ Generate ├─────►│ Validate ├─────►│ Duplicate├─────►│  Review  │
 └──────────┘      └──────────┘      │  Check   │      │  Queue   │
                                     └────┬─────┘      └────┬─────┘
                                          │                 │
 ┌──────────┐      ┌──────────┐           │                 │
 │Publishing│◄─────│ Approve  │◄──────────┴─────────────────┘
 └────┬─────┘      └──────────┘
      │
 ┌────▼─────┐
 │Analytics │
 └──────────┘
```

The content generation pipeline uses seven stages:

1. **Generate**: The Quiz Agent, Assignment Agent, or Study Material Agent initiates generation by requesting content based on parameters (e.g., Topic: Calculus, Type: MCQ, Board: CBSE).
2. **Validate**: The Content Validator checks the output against matching schemas, verifying text formatting, and safety policies.
3. **Duplicate Detection**: The Duplicate Checker generates vector embeddings of the content and queries the database vector index to ensure it is unique.
4. **Quality Review**: Automated heuristics score clarity, educational value, and check target guidelines. Low-scoring content is sent to the Admin Review Queue.
5. **Admin Approval**: Flagged content remains in the review queue for manual review. Admins can approve, adjust, or discard the output.
6. **Publishing**: The Publisher Agent tags approved content as `published` and syncs the records to Padhaku Portal or Padhaku Juniors database layers.
7. **Analytics**: The Analytics Agent tracks user interaction data (views, completion rates, error corrections) to refine prompts.

---

## 2. Error and Failure Policies
- **Validation Failure**: The pipeline retries generation up to 3 times with updated prompt corrections. If it continues to fail, the task is logged and aborted.
- **Timeout Recovery**: Jobs exceeding 60 seconds are terminated, status is updated to `timeout-retry`, and the scheduler logs the event.
