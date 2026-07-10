# Quiz Generation Agent

The **Quiz Generation Agent** is a core microservice in the Padhaku Ecosystem responsible for programmatically generating high-quality, syllabus-aligned, and taxonomically structured quizzes. It supports multiple formats, difficulties, and target demographics, ensuring strict formatting for mathematical expressions and logical constraints.

---

## 1. Purpose
The primary purpose of the Quiz Agent is to automate the creation of balanced academic quizzes for Padhaku Portal and Padhaku Juniors. It eliminates manual authoring bottlenecks while maintaining a high pedagogical standard by aligning generated questions with specific Bloom's Taxonomy cognitive levels and curriculum criteria.

## 2. Responsibilities
*   **Curriculum-Aligned Generation**: Generate questions mapped directly to specific subjects, chapters, topics, and exam taxonomies.
*   **Format Diversity**: Support multiple question types including Multiple Choice Questions (MCQs), True/False, Fill-in-the-Blanks, and Matching cards.
*   **Difficulty Calibration**: Calibrate cognitive complexity dynamically across EASY, MEDIUM, and HARD levels using score multipliers.
*   **LaTeX Integration**: Guarantee that mathematical equations and scientific notations are clean, balanced, and double-escaped for frontend KaTeX engines.
*   **Socratic Hinting**: Formulate graduated, non-revealing hints that guide students step-by-step rather than giving away the answers.
*   **Schema Enforcement**: Enforce complete structural compliance with the global `QuizSchema` and `MCQSchema` structures.

## 3. Non-Responsibilities
*   **Student Grading**: The agent does not execute student answers or calculate final grades (handled by the Grading Service).
*   **Session Management**: It does not track live test-taking timers, active submissions, or user progress (handled by the Portal Quiz Engine).
*   **Analytics Aggregation**: It does not aggregate leaderboard statistics or historical cohorts (handled by the Analytics Agent).
*   **Plagiarism & Duplication Verification**: While it calls validation interfaces, it is not responsible for storing the global vector index of existing questions (delegated to the Duplicate Checker).

## 4. Scope
The Quiz Agent serves the Padhaku Portal (higher education, GATE/JEE preparation) and Padhaku Juniors (K-12 basic learning) apps. It operates asynchronously within the content generation pipeline.

---

## 5. Directory Structure
```text
a:/GitHub/Padhaku-Core/agents/quiz-agent/
├── README.md                 # High-level overview and onboarding guide
├── SPECIFICATION.md          # Technical contracts, schemas, and configurations
├── DOCUMENTATION.md          # Architectural flows, prompts, and detailed examples
├── src/
│   ├── generator.py          # Main LLM pipeline executor
│   ├── prompts.py            # Academic template builders and Bloom's overrides
│   └── validator.py          # Local LaTeX and schema verification logic
├── tests/
│   ├── test_generator.py     # Unit tests for the generation pipeline
│   └── test_validation.py    # Integration tests with validation schemas
└── config.json               # Default model parameters and temperature scales
```

---

## 6. Related Agents
*   **Content Validator** (`a:/GitHub/Padhaku-Core/agents/content-validator/`): Inspects the generated text for language quality and toxicity.
*   **Duplicate Checker** (`a:/GitHub/Padhaku-Core/agents/duplicate-checker/`): Computes semantic similarity indices to avoid duplicate questions.
*   **Notes Agent** (`a:/GitHub/Padhaku-Core/agents/notes-agent/`): Provides the primary study material that the Quiz Agent targets.
*   **DPP Agent** (`a:/GitHub/Padhaku-Core/agents/dpp-agent/`): Reuses generated MCQ collections to formulate daily practice sheets.

---

## 7. Quick Start
To initialize the Quiz Agent locally for development:

1.  **Configure Environment**:
    Create a local `.env` file under the agent directory:
    ```env
    LLM_PROVIDER=openai
    OPENAI_API_KEY=your-api-key-here
    VALIDATOR_SERVICE_URL=http://localhost:8081
    DUPLICATE_CHECKER_URL=http://localhost:8082
    ```

2.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

3.  **Run the Generator Service**:
    ```bash
    python src/generator.py --topic "RLC Resonance" --count 5
    ```

4.  **Execute Tests**:
    ```bash
    pytest tests/
    ```
