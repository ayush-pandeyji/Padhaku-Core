# Coursework Assignment Generation Agent

The **Assignment Agent** is an automated microservice in the Padhaku Ecosystem designed to generate comprehensive, structured coursework assignments, assessment objectives, detailed instructions, template attachment metadata, late submission policy rules, and multi-criteria evaluation rubrics.

---

## 1. Purpose
The Assignment Agent enables educators to quickly generate pedagogically sound coursework tasks. It automates the drafting of student instructions, maps complex requirements to Bloom's Taxonomy cognitive dimensions (specifically targeting the *CREATE* and *ANALYZE* levels), and produces balanced assessment rubrics that simplify grading.

## 2. Responsibilities
*   **Structured Rubric Synthesis**: Produce multi-dimensional evaluation rubrics with precise scoring weights and detailed performance expectations.
*   **Instruction Construction**: Generate clear, comprehensive instructions formatted in rich Markdown, outlining steps and constraints.
*   **Late Policy Management**: Define explicit late submission rules, including per-day deductions, maximum extension parameters, and hard cutoffs.
*   **Attachment Linking**: Programmatically associate required materials, templates, and syllabus specs with storage bucket URLs.
*   **Constraint Checking**: Enforce alignment between global metadata, academic tags, difficulty thresholds, and maximum marks.

## 3. Non-Responsibilities
*   **Plagiarism Detection**: It does not scan student submissions for text or code duplication (handled by the Duplicate Checker).
*   **Submission Evaluation**: The agent does not grade student uploads or record scores in the student profile database (delegated to the Evaluation Engine).
*   **File Storage Operations**: It does not host file assets; it only references metadata links targeting AWS S3 or Firebase Cloud Storage.

## 4. Scope
The Assignment Agent operates within Padhaku Portal's teacher panel to assist in class syllabus deployment. It is triggered by curriculum milestones or teacher instructions.

---

## 5. Directory Structure
```text
a:/GitHub/Padhaku-Core/agents/assignment-agent/
├── README.md                 # High-level overview and developer onboarding
├── SPECIFICATION.md          # Technical specifications, API schemas, and policies
├── DOCUMENTATION.md          # Internal architecture, prompts, and detailed examples
├── src/
│   ├── generator.py          # LLM prompt pipeline script
│   ├── rubric_builder.py     # Rubric balancing and criteria scoring modules
│   └── policy_enforcer.py    # Date validation and late deduction rules
├── tests/
│   ├── test_generator.py     # Unit testing for rubric balance and models
│   └── test_integration.py   # System integration tests
└── config.json               # Default weights and markdown limits configuration
```

---

## 6. Related Agents
*   **Publisher Agent** (`a:/GitHub/Padhaku-Core/agents/publisher-agent/`): Handles publishing and distributing course assignments to student streams.
*   **Notes Agent** (`a:/GitHub/Padhaku-Core/agents/notes-agent/`): Generates reading guides that form the theoretical basis for assignments.
*   **Notification Agent** (`a:/GitHub/Padhaku-Core/agents/notification-agent/`): Alerts students regarding upcoming deadlines.

---

## 7. Quick Start
To launch the Assignment Agent service locally:

1.  **Configure Environment**:
    Write a local `.env` file under the agent directory:
    ```env
    LLM_PROVIDER=anthropic
    ANTHROPIC_API_KEY=your-api-key-here
    S3_STORAGE_BUCKET=padhaku-assignments-dev
    ```

2.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

3.  **Run Coursework Generator**:
    ```bash
    python src/generator.py --chapter "Syntax Analysis" --max-marks 20
    ```

4.  **Execute Tests**:
    ```bash
    pytest tests/
    ```
