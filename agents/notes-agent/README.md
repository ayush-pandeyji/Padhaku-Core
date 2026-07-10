# Notes Generation Agent

The **Notes Generation Agent** is a foundational microservice in the Padhaku Ecosystem. It parses syllabus outlines, curriculum targets, and lecture references to draft primary chapter-level academic study notes, theoretical frameworks, concept slides, and step-by-step mathematical examples.

---

## 1. Purpose
The primary purpose of the Notes Agent is to automate the drafting of high-fidelity, pedagogically sound educational notes. It constructs granular conceptual outlines mapped to Bloom's Taxonomy cognitive dimensions (specifically *UNDERSTAND* and *APPLY* levels), ensuring all mathematical content uses proper LaTeX notation.

## 2. Responsibilities
*   **Primary Guide Generation**: Author comprehensive academic guides based on raw syllabus outlines.
*   **Granular Concept Breakdowns**: Divide textbook chapters into structured, swipeable slide-like concepts.
*   **Objective Specification**: Formulate explicit, student-facing learning objectives for each chapter.
*   **Formula Isolation**: Extract algebraic equations and definitions into dedicated arrays for math indexing.
*   **Solved Exercise Formulation**: Create graduated, detailed examples demonstrating the practical application of theories.

## 3. Non-Responsibilities
*   **Practice Sheet Creation**: The agent is not responsible for compiling homework sets (handled by the DPP Agent).
*   **Assessment Authoring**: It does not build timed quizzes (handled by the Quiz Agent).
*   **Summary Synthesis**: It does not digest external web links or textbooks into cheat sheets (handled by the Study Material Agent).

## 4. Scope
The Notes Agent runs within the Padhaku Portal and Padhaku Juniors curriculum pipelines, generating core textbook chapters and teacher lecture outlines.

---

## 5. Directory Structure
```text
a:/GitHub/Padhaku-Core/agents/notes-agent/
├── README.md                 # High-level overview and onboarding
├── SPECIFICATION.md          # Technical schemas, configurations, and validators
├── DOCUMENTATION.md          # Architecture, prompts, and detailed examples
├── src/
│   ├── generator.py          # Main prompt orchestrator
│   └── latex_parser.py       # LaTeX balance checking and character escaping
├── tests/
│   ├── test_generator.py     # Unit testing for note structure
│   └── test_latex.py         # Testing equations rendering
└── config.json               # Default temperature models and length boundaries
```

---

## 6. Related Agents
*   **Study Material Agent** (`a:/GitHub/Padhaku-Core/agents/study-material-agent/`): Compresses the notes generated here into cheat sheets.
*   **Assignment Agent** (`a:/GitHub/Padhaku-Core/agents/assignment-agent/`): Synthesizes assignments based on notes concepts.
*   **Duplicate Checker** (`a:/GitHub/Padhaku-Core/agents/duplicate-checker/`): Computes vector similarity bounds to prevent overlapping notes (threshold: `0.90`).

---

## 7. Quick Start
To launch the Notes Agent locally:

1.  **Configure Environment**:
    Create a local `.env` file under the agent directory:
    ```env
    LLM_PROVIDER=openai
    OPENAI_API_KEY=your-api-key-here
    DUPLICATE_CHECKER_URL=http://localhost:8082
    ```

2.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

3.  **Run Notes Generator**:
    ```bash
    python src/generator.py --syllabus "Graph Coloring" --grade "Undergraduate"
    ```

4.  **Execute Tests**:
    ```bash
    pytest tests/
    ```
