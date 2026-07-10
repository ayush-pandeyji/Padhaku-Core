# Study Material Generation Agent

The **Study Material Agent** is an automated summarization and synthesis microservice in the Padhaku Ecosystem. It digests raw textbook segments, PDFs, slides, and websites to generate highly structured learning aids, such as revision cheat sheets, quick-reference guides, and textbook chapter summaries.

---

## 1. Purpose
The primary purpose of the Study Material Agent is to convert long-form, unstructured learning content into dense, structured study guides. It extracts core definitions, key equations, and conceptual comparisons, formatting them into swipeable concepts, formula blocks, and solved examples to assist student revision.

## 2. Responsibilities
*   **Content Extraction & Digesting**: Parse raw text, scrape validated web links, and digest uploaded course materials.
*   **Formatting Structure**: Organize data into structured Markdown lists, key tables, and code snippets.
*   **Formula Extraction**: Detect and isolate mathematical expressions into structured formula records with LaTeX syntax.
*   **Reading Time Computation**: Programmatically estimate reading duration based on word counts.
*   **Reference Resolution**: Link study aids back to original syllabus topics and reference source textbooks.

## 3. Non-Responsibilities
*   **Primary Note Creation**: It does not create the primary syllabus-level lecture notes from scratch (handled by the Notes Agent).
*   **Quiz Authoring**: It does not write student test questions, though it references them (handled by the Quiz Agent).
*   **Content Hosting**: It does not store physical uploaded PDFs (delegated to Cloud Storage integration).

## 4. Scope
The Study Material Agent serves students on Padhaku Portal and Padhaku Juniors. It works on-demand when a student requests a "quick review" or "cheat sheet" for a chapter.

---

## 5. Directory Structure
```text
a:/GitHub/Padhaku-Core/agents/study-material-agent/
├── README.md                 # High-level system overview
├── SPECIFICATION.md          # Input/output schemas, API endpoints, validations
├── DOCUMENTATION.md          # Processing pipeline, prompts, and detailed examples
├── src/
│   ├── generator.py          # Main summarizer LLM module
│   ├── scraper.py            # Safe URL reader and PDF content extractor
│   └── time_estimator.py     # Word count reading pace calculation
├── tests/
│   ├── test_generator.py     # Unit tests for summarization layouts
│   └── test_scraper.py       # Integration tests with web inputs
└── config.json               # Word count boundaries and scraper settings
```

---

## 6. Related Agents
*   **Notes Agent** (`a:/GitHub/Padhaku-Core/agents/notes-agent/`): Generates the canonical notes that this agent summarizes.
*   **Duplicate Checker** (`a:/GitHub/Padhaku-Core/agents/duplicate-checker/`): Prevents generation of duplicate summaries.
*   **Content Validator** (`a:/GitHub/Padhaku-Core/agents/content-validator/`): Checks summaries for grade-level readability.

---

## 7. Quick Start
To initialize the Study Material Agent locally:

1.  **Configure Environment**:
    Create a local `.env` file under the agent directory:
    ```env
    LLM_PROVIDER=openai
    OPENAI_API_KEY=your-api-key-here
    SCRAPER_ALLOWED_DOMAINS=mit.edu,wikipedia.org,padhakuportal.com
    ```

2.  **Install Dependencies**:
    ```bash
    pip install -r requirements.txt
    ```

3.  **Run Summarizer**:
    ```bash
    python src/generator.py --url "https://en.wikipedia.org/wiki/Graph_coloring" --format "cheat-sheet"
    ```

4.  **Execute Tests**:
    ```bash
    pytest tests/
    ```
