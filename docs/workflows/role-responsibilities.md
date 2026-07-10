# Role Responsibilities and Permission Matrix

This document defines the roles, authorization policies, operational boundaries, and system permissions that govern both human users and AI agents within Padhaku-Core.

---

## 1. Overview
The Padhaku Ecosystem operates on a multi-tenant, hybrid architecture where automated AI agents and human domain experts collaborate. To prevent unauthorized actions, secure student data, and guarantee the integrity of published materials, a strict Role-Based Access Control (RBAC) model is enforced.

---

## 2. Purpose
The purpose of the Roles and Responsibilities framework is to:
- **Enforce Least Privilege**: Limit users and agents to only the minimum permissions necessary to execute their designated tasks.
- **Define Agent Boundaries**: Ensure automated agents cannot self-publish content without going through validation gates.
- **Track Accountability**: Maintain clear records of who (or which agent) generated, reviewed, modified, or published any content item.

---

## 3. Scope
This governance matrix applies to:
- **AI Agents**: Quiz, Assignment, Notes, Validator, and Duplicate Checker agents.
- **Human Operators**: Teachers, Students, Reviewers, Moderators, and Administrators.
- **Core Operations**: System configurations, data syncing, audit logging, and queue access.

---

## 4. Role Hierarchy and Content Lifecycle
The following Mermaid diagram shows how educational content transitions between different roles in the ecosystem:

```mermaid
flowchart LR
    Teacher[Teacher] -->|Drafts Parameters| Agent[AI Agent]
    Agent -->|Generates Content| System[System Validator]
    System -->|Scores & Flags| Reviewer[Reviewer]
    Reviewer -->|Edits & Grades| Moderator[Moderator]
    Moderator -->|Approves| Admin[Admin]
    Admin -->|Authorizes Launch| Publisher[Publisher]
    Publisher -->|Publishes to Portal| Student[Student]
```

---

## 5. Role and Permission Matrix

Padhaku-Core defines eight distinct operational roles. Below is the permission matrix mapping actions to authorization scopes:

| Action / Capability | Student | Teacher | AI Agent | Reviewer | Moderator | Publisher | System | Admin |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **View Published Content** | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| **Request Generation** | No | Yes | Yes | Yes | Yes | Yes | Yes | Yes |
| **Draft / Edit Content** | No | Yes | Yes | Yes | Yes | No | Yes | Yes |
| **Execute Automated Validation**| No | No | Yes | No | No | No | Yes | Yes |
| **Grade / Override QA Score** | No | Yes | No | Yes | Yes | No | No | Yes |
| **Access Review Queue** | No | No | No | Yes | Yes | No | Yes | Yes |
| **Approve Content** | No | No | No | No | Yes | No | No | Yes |
| **Publish Content** | No | No | No | No | No | Yes | No | Yes |
| **Manage System Configs** | No | No | No | No | No | No | Yes | Yes |
| **User & Tenant Management** | No | No | No | No | No | No | No | Yes |

### 5.1 Role Explanations and Restrictions

1. **Student**
   - *Scope*: Pure consumer role.
   - *Restrictions*: Zero write access to content repositories, queues, schemas, or analytics pipelines. Cannot request raw AI model completions.
2. **Teacher**
   - *Scope*: Domain instructor.
   - *Restrictions*: Can request content generation (quizzes/assignments) and provide manual grading inputs. Cannot approve content for public consumption or override system duplicate checks.
3. **AI Agent**
   - *Scope*: Automated generators (e.g., Quiz Agent, DPP Agent, Notes Agent).
   - *Restrictions*: Restricted to generation and automated validation functions. Cannot publish directly or edit configuration schemas.
4. **Reviewer**
   - *Scope*: Domain expert/proofreader.
   - *Restrictions*: Can edit content drafts and adjust grammatical/educational metrics in the Review Queue. Cannot publish content or authorize API integrations.
5. **Moderator**
   - *Scope*: Senior reviewer/policy auditor.
   - *Restrictions*: Review queue supervisor. Can resolve flags, approve items, and reject duplicate contents. Cannot modify core system variables.
6. **Publisher**
   - *Scope*: Synchronizer agent/database publisher.
   - *Restrictions*: Sole role authorized to update content status to `published` and sync with external client layers (Padhaku Portal/Juniors). Cannot perform editing or review.
7. **System**
   - *Scope*: Core infrastructure, scheduler, and background validators.
   - *Restrictions*: Full read/write access to internal services. Restricted from modifying billing profiles or tenant subscriptions.
8. **Admin**
   - *Scope*: Root administrator.
   - *Restrictions*: Full system clearance. All actions must be cryptographically signed and recorded in secure audit vaults.

---

## 6. Practical Scenario Walkthrough

### Scenario: Publishing a High-Stakes Calculus Quiz
1. **Initiation**: A **Teacher** logs in and submits a generation request for "UPSC Mathematics: Calculus".
2. **Execution**: The **AI Agent (Quiz Generator)** intercepts the event, compiles the prompt, and queries the LLM. It generates 5 math questions and passes them to the validation stage.
3. **Validation**: The **System** runs JSON schema validations and LaTeX checks. Finding that one LaTeX tag is slightly malformed, the System tags the quiz status as `needs_review` and inserts it into the Review Queue.
4. **Correction**: A human **Reviewer** opens the quiz, updates the malformed LaTeX formula (e.g., changing `\int{x}dx` to `\int x \, dx`), and updates the quality metrics.
5. **Approve**: A **Moderator** verifies the changes and flags the quiz as `approved_for_publishing`.
6. **Sync**: The **Publisher** picks up the approved event, modifies the status to `published`, and synchronizes the records with the main database.
7. **Consumption**: The **Student** opens the app and solves the quiz.

---

## 7. Best Practices
- **Strict Separation of Duties**: Never allow the same actor to author a piece of content and also mark it as published. This prevents collusion and formatting errors.
- **Principle of Least Privilege (PoLP)**: Review permissions periodically (every quarter). If an agent or user does not require write capability to a table, revoke it.
- **Log System/Admin Access**: All actions taken by Admins or Systems must be written to read-only logs (e.g., AWS CloudWatch with write-once-read-many policy).
- **Enforce JWT Token Scopes**: Map roles directly to JWT claims (`scp: ["quiz:create", "review:read"]`) and check them on every API request.

---

## 8. Future Enhancements
- **Dynamic Attribute-Based Access Control (ABAC)**: Transition from simple roles to attribute-driven permissions (e.g., a teacher can only edit quizzes matching their assigned school ID and subject).
- **Multi-Signature Approvals**: Implement multi-sig governance rules for competitive exam papers (e.g., requiring approvals from 2 separate Reviewers before the Admin can publish).
- **OAuth2 Agent Delegation**: Enable AI agents to authenticate securely using short-lived OAuth machine-to-machine tokens with restricted scopes.

---

## 9. Common Mistakes to Avoid
- **Hardcoding Admin Scopes**: Setting static boolean flags like `isAdmin = true` in frontend clients instead of performing server-side cryptographic token validation.
- **Bypassing Review for Teachers**: Permitting Teachers to publish materials directly to the public database without moderator validation, leading to formatting mismatches.
- **Permissions Creep**: Assigning Moderator permissions to regular Reviewers to speed up operations, bypassing internal quality controls.
- **Sharing Service Account Tokens**: Sharing the same API key among multiple AI agents, making audit tracking of rogue agents impossible.

---

## 10. References
- [Padhaku Security Architecture](../security.md)
- [API Authorization Specifications](../api/authorization.md)
- [Ecosystem Core Workflows](../workflow.md)
