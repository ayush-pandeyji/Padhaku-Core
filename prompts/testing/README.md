# Prompt Testing Domain

This directory defines the automated testing criteria, regression benchmarks, output validations, and edge-case testing procedures for prompts in the Padhaku Ecosystem.

---

## 1. Overview
The testing folder structures prompt verification. It defines rules for unit testing, regression testing, schema validations, and benchmarking prompt templates against LLM providers.

## 2. Folder Purpose
To maintain prompt stability. Establishing strict testing guidelines ensures that prompt updates (e.g. minor formatting edits) do not introduce regression issues, decrease model generation accuracy, or increase token overhead.

## 3. Design Philosophy
*   **Continuous Testing**: Run prompt regression evaluations on every code and prompt pull request.
*   **Cross-Model Verification**: Benchmark prompt variations against multiple LLM backends (Gemini Pro, Gemini Flash, Claude).
*   **Behavioral Auditing**: Focus testing on edge-case scenarios (e.g., extremely long topics, mathematical inputs) to ensure prompt stability.

## 4. File Descriptions
*   [prompt-testing.md](file:///a:/GitHub/Padhaku-Core/prompts/testing/prompt-testing.md): Detailed specifications for unit testing, regression audits, schema validation gates, and benchmarking pipelines.

## 5. Examples
For code-level examples of testing parameters, see [prompt-testing.md](file:///a:/GitHub/Padhaku-Core/prompts/testing/prompt-testing.md) or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To introduce automated prompt playground testing suites:
1.  Define playground parameters inside `prompt-testing.md`.
2.  Set rules for automated UI playground interactions.
3.  Deploy.

## 7. Best Practices
1.  **Test All Variables**: Run tests using all possible variable options (Easy/Medium/Hard/Expert).
2.  **Benchmark Costs**: Monitor token costs and response latency changes on every prompt revision.
3.  **Strict Regression Gates**: Require that new prompt updates maintain equal or higher accuracy scores than previous versions before approval.
