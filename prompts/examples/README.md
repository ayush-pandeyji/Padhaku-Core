# Prompt Examples Domain

This directory defines the standards, formats, and design rules for few-shot examples and input/output pairs in the Padhaku Ecosystem.

---

## 1. Overview
The examples folder structures educational few-shot blocks. It dictates how few-shot files are formatted and ingested to guide model reasoning without bloating templates.

## 2. Folder Purpose
To maintain clean prompts. Rather than inlining massive text examples inside system prompts, files in this directory serve as modular few-shot libraries loaded dynamically by generation pipelines.

## 3. Design Philosophy
*   **Decoupled Payloads**: Few-shot examples are separated from instruction templates, enabling quick updates without versioning templates.
*   **Diverse Scopes**: Examples match target demographics (e.g. portal engineering vs. juniors school level).
*   **Factual Accuracy**: Few-shots must use scientifically and mathematically verified content, preventing hallucinated patterns.

## 4. File Descriptions
*   [examples-standards.md](file:///a:/GitHub/Padhaku-Core/prompts/examples/examples-standards.md): Guidelines for structuring input/output payload JSON blocks and mathematical few-shots.

## 5. Examples
For code-level examples of few-shot metadata blocks, refer to the files in this directory or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To introduce localized language few-shots:
1.  Define a new schema structure for translations under `examples-standards.md`.
2.  Map input parameters to specific target language properties.
3.  Deploy.

## 7. Best Practices
1.  **Format Consistency**: Match JSON formats exactly to schemas under `schemas/`.
2.  **Representative Sampling**: Keep few-shots minimal but representative of edge-case scenarios (e.g. math resonance equations).
3.  **Strict Limits**: Limit few-shot counts to 2 or 3 examples per file to minimize token consumption.
