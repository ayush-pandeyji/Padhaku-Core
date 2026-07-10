# Daily Practice Problems (DPP) Compilation Agent

The **DPP Agent** is an engagement and homework compilation service in the Padhaku Ecosystem. It selects relevant questions from the MCQ database repository and compiles structured Daily Practice Problem (DPP) sheets aligned with specific calendar dates, target topics, and cohort learning tracks.

---

## 1. Purpose
The primary purpose of the DPP Agent is to automate the daily homework delivery pipeline. It ensures that students receive a small, balanced set of practice exercises (typically 5 to 10 questions) each day, complete with step-by-step mathematical solutions and gamified XP rewards to encourage daily learning streaks.

## 2. Responsibilities
*   **Targeted Question Selection**: Query and retrieve MCQ question IDs from the database that match a specified subject, topic, and difficulty ratio.
*   **Solution Compilation**: Generate detailed step-by-step derivations and textual explanations for each selected question.
*   **XP & Duration Balancing**: Programmatically compute estimated completion times and allocate gamified XP rewards based on difficulty distribution.
*   **Calendar Synchronization**: Target specific calendar dates (`YYYY-MM-DD`) to structure the study schedule.
*   **Schema Enforcement**: Validate that the resulting practice sheets comply with the global `DPPSchema` and match related question metadata.

## 3. Non-Responsibilities
*   **Timed Quiz Execution**: The agent does not host active exam rooms or enforce timers (handled by the Quiz Engine).
*   **Grading & Response Tracking**: It is not responsible for validating student selections or updating their profile response histories.
*   **Direct Question Generation**: The agent is designed to compile existing questions; it does not author raw MCQs from scratch unless the available database pool is exhausted.

## 4. Scope
The DPP Agent serves students on Padhaku Portal and Padhaku Juniors. It operates on a scheduled daily cron triggers to generate the next day's homework sets.

---

## 5. Directory Structure
```text
a:/GitHub/Padhaku-Core/agents/dpp-agent/
├── README.md                 # High-level overview and onboarding guide
├── SPECIFICATION.md          # Technical specifications, schema mappings, and validators
├── DOCUMENTATION.md          # Architectural flows, prompts, and detailed examples
├── src/
│   ├── compiler.py           # Main question assembly script
│   ├── query_engine.py       # Database query builder for difficulty distributions
│   └── solution_builder.py   # LLM step-by-step solution derivation module
├── tests/
│   ├── test_compiler.py      # Unit tests for question counts and distribution checks
│   └── test_integration.py   # Database integration and scheduling tests
└── config.json               # Default XP weights and duration multipliers
```

---

## 6. Related Agents
*   **Quiz Agent** (`a:/GitHub/Padhaku-Core/agents/quiz-agent/`): Authors the raw MCQs that the DPP Agent selects and groups.
*   **Notification Agent** (`a:/GitHub/Padhaku-Core/agents/notification-agent/`): Dispatches alert reminders to students when a new DPP goes live.
*   **Analytics Agent** (`a:/GitHub/Padhaku-Core/agents/analytics-agent/`): Monitors student performance on completed DPPs.

---

## 7. Quick Start
To launch the DPP Agent locally for development:

1.  **Configure Environment**:
    Create a local `.env` file under the agent directory:
    ```env
    LLM_PROVIDER=openai
    OPENAI_API_KEY=your-api-key-here
    MONGO_URI=mongodb://localhost:27017
    DATABASE_NAME=padhaku_content
    ```

2.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

3.  **Run DPP Compiler**:
    ```bash
    python src/compiler.py --topic "LL(1) Parsers" --date "2026-07-11"
    ```

4.  **Execute Tests**:
    ```bash
    pytest tests/
    ```
