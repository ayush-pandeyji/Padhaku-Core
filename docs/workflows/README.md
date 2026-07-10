# Padhaku Governance and Workflow Directory

This directory houses the comprehensive governance frameworks, operational workflows, and security matrices that regulate the lifecycle of AI-generated and human-reviewed educational content within the Padhaku Ecosystem.

---

## 1. Overview
As Padhaku-Core serves as the central AI engine powering multiple portals (Padhaku Portal, Padhaku Juniors, Competitive Exam Platform, and Government Exam Platform), maintaining strict operational governance is critical. The workflows defined in this directory establish a unified standard for how content is generated, verified, dispatched, and audited across all systems. This ensures that every piece of learning material conforms to high academic and technical standards before it ever reaches a student.

---

## 2. Purpose
The purpose of the Padhaku Governance Framework is to:
- **Enforce Quality and Rigor**: Prevent AI hallucinations, syntax errors (such as broken LaTeX or malformed JSON), and duplicate content.
- **Define Clear Accountability**: Delineate operational boundaries and access permissions for both automated AI agents and human users.
- **Streamline Communication**: Provide reliable notification routing across Telegram, Email, WhatsApp, and Mobile Push to keep all actors in sync.
- **Establish Future Extensibility**: Outline roadmap-aligned policies for adaptive testing graphs, current affairs pipelines, and mobile synchronization.

---

## 3. Scope
This governance framework applies to all modules in the Padhaku-Core repository, including:
- **AI Content Generators**: Quiz, Assignment, and Study Notes agents.
- **Automated Validators**: Content Validator and Duplicate Checker agents.
- **Administrative Interfaces**: Operational review queues and database synchronization publishers.
- **Downstream Consumers**: Padhaku Portal (Higher Education) and Padhaku Juniors (K-12).

---

## 4. Governance Lifecycle Diagram
The following Mermaid diagram illustrates the unified lifecycle of educational content as it passes through roles, quality assurance gates, and notification dispatch mechanisms.

```mermaid
flowchart TD
    A[Teacher/System Request] -->|Initiates Generation| B(AI Generation Agents)
    B -->|Outputs Unvalidated JSON| C{Content Validator}
    C -->|Schema/LaTeX Fail| D[Retry Loop - Max 3]
    D -->|Persistent Fail| E[Log System Alert & Abort]
    C -->|Pass JSON Schema| F{Duplicate Checker}
    F -->|Similarity > 85%| G[Discard/Regenerate]
    F -->|Unique Content| H{Heuristic QA Scorer}
    H -->|Score >= 90%| I[Auto-Publisher Agent]
    H -->|Score < 90%| J[Admin Review Queue]
    J -->|Notification Triggered| K[Moderator/Admin Review]
    K -->|Approved| I
    K -->|Rejected| G
    I -->|Sync Content| L[(Production Database)]
    I -->|Notification Event| M[Notification Dispatch Agent]
    M -->|Push/SMS/Email/TG| N[Students & Teachers Alerted]
```

---

## 5. End-to-End Governance Example
To illustrate how these workflows interact, consider a JEE Physics Quiz generation scenario:
1. **Trigger**: A **Teacher** requests a new 5-question quiz on "Electromagnetic Induction".
2. **Generation**: The **Quiz Agent** generates the content matching the standard JSON schema.
3. **QA check**:
   - The **Content Validator** parses the JSON and verifies that all math formulas use valid LaTeX syntax (e.g., `\Phi = B \cdot A \cos\theta`).
   - The **Duplicate Checker** generates vector embeddings and confirms that the questions are not duplicates of existing question banks.
   - The **QA Heuristics Engine** scores the quiz based on educational clarity, grammar, and difficulty alignment, scoring it at `88%` due to a minor grammar warning.
4. **Queue & Role Action**: Because the score is under the `90%` auto-publish threshold, the quiz is routed to the **Admin Review Queue**. The system updates the status to `pending_review`.
5. **Notification**: The **Notification Agent** sends a priority-medium notification to the **Reviewer** Slack/Telegram channel using the `tpl_review_pending` template.
6. **Resolution**: A human **Reviewer** logs in, corrects the minor wording, and clicks **Approve**. The **Admin** validates the override.
7. **Publishing**: The **Publisher Agent** marks the quiz as `published` and pushes it to the database.
8. **User Alert**: The **Notification Agent** dispatches a push alert to **Students** subscribed to JEE Physics: *"New Quiz Available: Master Electromagnetic Induction!"* with deep-link: `padhaku://quizzes/q-electromag-102`.

---

## 6. Best Practices
- **Never Bypass Validators**: Automated validation checks must run in CI/CD and production pipelines. No manual override should insert unvalidated content.
- **Strict Role Decoupling**: AI agents must never have write access to user accounts, and students must never have write access to content repositories.
- **Idempotency in Notifications**: Every notification event must carry a unique transaction/correlation ID to avoid duplicate alerts across channels.
- **Fail-Safe Defaults**: If a QA metric fails to calculate, treat it as a failure and route the content to the Admin Review Queue rather than auto-publishing it.

---

## 7. Future Enhancements
- **LLM-in-the-Loop QA**: Utilizing advanced LLM evaluation metrics (e.g. RAG Triad, G-Eval) to score explanation clarity and detect hallucinations.
- **Decentralized Role Approvals**: Implementing multi-sig approvals for high-stakes curriculum changes.
- **Smart Queue Load Balancing**: Automatically assigning review tasks to human moderators based on their domain expertise (e.g., matching a Math teacher to a Calculus quiz).

---

## 8. Common Mistakes to Avoid
- **Hardcoding Notification Tokens**: Storing Twilio or FCM keys inside repository code instead of secure Environment Vaults.
- **Assuming LaTeX Math Syntax is Clean**: Trusting raw LLM outputs without programmatic parser execution, causing rendering breaks on client apps.
- **Conflating Reviewers and Publishers**: Allowing the same human actor to author, review, and self-publish high-stakes competitive exam content without secondary approval.

---

## 9. References
For detailed specs and deep-dives, consult the following workflow documents:
- [Notification Workflow](notification-workflow.md) - Payload schemas, templates, routing rules, and dead-letter queue recovery.
- [Role Responsibilities](role-responsibilities.md) - Complete permissions, access control matrices, and role restrictions.
- [Quality Assurance](quality-assurance.md) - Exact metrics, hallucination checks, validation heuristics, and failure codes.
- [Future Workflows](future-workflows.md) - Multi-phase plans for current affairs, adaptive learning graphs, and mobile offline synchronization.

For system architecture context:
- [System Vision Document](../vision.md)
- [Ecosystem Core Architecture](../architecture.md)
- [Product & Engineering Roadmap](../roadmap.md)
