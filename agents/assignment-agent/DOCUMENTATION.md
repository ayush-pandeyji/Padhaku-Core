# Assignment Agent Architectural Documentation

This document describes the design patterns, processing pipelines, prompting structures, and verification flows for the Assignment Agent.

---

## 1. System Architecture & Data Flows
The Assignment Agent coordinates prompt construction, weight balancing, and policy verification.

```mermaid
graph TD
    A[Educator Dashboard Request] --> B[Sanitize Outlines & Dates]
    B --> C[Retrieve Reference Syllabus Context]
    C --> D[LLM Rubric & Instruction Constructor]
    D --> E[Output Parser]
    E -- Parse Success --> F[Rubric Balance Checking Engine]
    E -- Parse Failure --> G[Fallback Repair Generator]
    G --> E
    F -- Balance Match --> H[Late Policy & Date Validator]
    F -- Mismatch --> I[Normalizing Scaler Module]
    I --> H
    H -- Sane Parameters --> J[Attachment Link Metadata Injector]
    J --> K[Database Publisher & Event Dispatcher]
```

### Execution Steps
1.  **Request Parsing**: Validates request parameters and cleans input topic details.
2.  **Context Loading**: Fetches specific chapter guides to align requirements.
3.  **Generation Phase**: Instructs LLM to generate rich Markdown instructions and structured JSON rubrics.
4.  **Rubric Balance Hook**: Evaluates if the sum of criteria weights matches the maximum marks constraint.
5.  **Policy Integrity Check**: Validates late parameters and due date timelines.
6.  **Assets Registry**: Adds attachment metadata for supporting templates.
7.  **Publication**: Saves the record to database collection and fires events.

---

## 2. Prompts & Prompt Templates
The agent builds instructions targeting advanced Bloom's levels (specifically, *CREATE*).

### System Prompt Template
```text
You are a university compiler design professor drafting a high-stakes coursework assignment.
Your target topic is: {topic_outline}
Total Marks available: {max_marks}
Difficulty level: {difficulty_level}

Create an academic assignment details payload. Follow these constraints:
1. INSTRUCTIONS: Write detailed, structured steps in markdown format. Use code blocks and tables where necessary.
2. FORMULAS: Any grammar representation, set descriptions, or transitions must be formatted in LaTeX. Escape all backslashes as double-backslashes (e.g. use "L(G) = \\{ w \\in \\Sigma^* \\mid \\dots \\}" in JSON strings).
3. RUBRIC: Define a list of assessment criteria where the sum of weight_marks strictly equals {max_marks}. Each rubric entry must have a criteria name, detailed description of what constitutes a perfect score, and allocated marks.
4. JSON ONLY: Return the result strictly in JSON formatting matching the assignment schema outline. Do not wrap output in markdown code blocks.
```

---

## 3. Complete Examples
Below is an example output generated for an LR(1) Parser Table Construction Assignment:

### Generated Assignment Payload Example
```json
{
  "metadata": {
    "id": "a95d9c24-5e8a-4d76-88ab-fcf2d1396a99",
    "platform": "padhaku-portal",
    "created_by": "t25e4c23-5e8a-4d76-88ab-fcf2d1396a22",
    "created_at": "2026-07-10T13:28:00.000Z",
    "updated_at": "2026-07-10T13:28:00.000Z",
    "published_at": "2026-07-10T13:30:00.000Z",
    "version": 1,
    "language": "en",
    "status": "PUBLISHED",
    "visibility": "PUBLIC",
    "content_hash": "b2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9811"
  },
  "difficulty": {
    "level": "HARD",
    "score_multiplier": 2.0,
    "bloom_level": "CREATE"
  },
  "tags": {
    "subject": "Compiler Design",
    "branch": "CSE",
    "chapter": "Syntax Analysis",
    "semester": 6,
    "university": "vtu",
    "curriculum": null,
    "topic": "LR Parsing Tables",
    "keywords": ["compilers", "lr parsing", "shift-reduce"]
  },
  "title": "LR(1) Parser Table Construction Assignment",
  "description": "Construct the LR(1) collection of items and build the transition table for the grammar provided in the attachments.",
  "instructions": "### LR(1) Parser Table Construction\n\n#### Objectives\nBy completing this coursework, students will be able to construct parsing items, compute lookaheads, and identify shift/reduce parsing conflicts for non-trivial context-free grammars.\n\n#### Grammar Definition\nConsider the augmented grammar $G'$ with production rules:\n$$S' \\rightarrow S$$\n$$S \\rightarrow C C$$\n$$C \\rightarrow c C \\ | \\ d$$\n\n#### Tasks\n1.  **Construct LR(1) Items**: Formulate the complete set of LR(1) items $I_0, I_1, \\dots, I_n$. Write down all derivations and item transitions step-by-step.\n2.  **Generate Action/Goto Table**: Build the action and goto transitions. Ensure you specify shift ($s_i$), reduce ($r_j$), and accept ($acc$) actions clearly.\n3.  **Conflict Identification**: Analyze if the grammar $G$ belongs to the $LR(1)$ family by identifying any shift-reduce or reduce-reduce conflicts. Write a brief proof if none exist.\n\n#### Formatting Rules\nSubmit your transition graph and parsing table as a single PDF. Use the attached template sheet for drafting tables.",
  "due_date": "2026-07-20T23:59:59.000Z",
  "max_marks": 20.0,
  "allowed_formats": [
    "application/pdf"
  ],
  "rubric": [
    {
      "criteria": "LR(1) Collection of Items Graph",
      "description": "Correct determination of all items states $I_k$ and accurate transitions including correct lookahead propagation.",
      "weight_marks": 10.0
    },
    {
      "criteria": "Action/Goto Parsing Table Representation",
      "description": "Accurate entries for all Shift and Goto states. Zero parser conflicts identified inside the final table matrix.",
      "weight_marks": 10.0
    }
  ],
  "attachments": [
    {
      "file_name": "Grammar-Specification.pdf",
      "file_url": "https://storage.padhakuportal.com/assignments/compiler-design/grammar-spec-v1.pdf",
      "size_bytes": 102450
    }
  ],
  "late_policy": {
    "allowed": true,
    "penalty_per_day_percent": 10.0,
    "max_days_allowed": 3
  }
}
```

---

## 4. Validation Rules in Action
*   **Rubric Score Balance Check**:
    $$\sum \text{weight\_marks}_k = 10.0 + 10.0 = 20.0$$
    This exactly matches `max_marks = 20.0`. If the generator outputted $8.0$ and $11.0$, the local balancer would scale:
    $$\text{Scale Factor} = \frac{20.0}{19.0} \approx 1.05263$$
    $$\text{Adjusted Criteria}_1 = 8.0 \times 1.05263 = 8.42$$
    $$\text{Adjusted Criteria}_2 = 11.0 \times 1.05263 = 11.58$$
*   **Due Date Check**:
    $$\text{due\_date (2026-07-20)} > \text{created\_at (2026-07-10)} \implies \text{Valid}$$
*   **Late Policy Check**:
    $$\text{allowed = true} \implies \text{penalties allowed to be non-zero (10.0\% per day, max 3 days)}$$

---

## 5. Future Improvements
*   **Peer Evaluation Support**: Auto-generate specialized peer grading guidelines for student-led reviews.
*   **GitHub Classroom Integration**: Support repositories sync and auto-test script hooks.

---

## 6. Acceptance Criteria
*   The assignment payload must pass strict JSON schema checking.
*   Instruction text must render LaTeX grammar rules and math symbols without parser warnings.
*   Rubric weights must balance to maximum marks in every generation execution.

---

## 7. Definition of Done
*   Test suite passes 100%.
*   Integration with Content Publisher is verified.
*   Documentation is peer-reviewed and signed off.
