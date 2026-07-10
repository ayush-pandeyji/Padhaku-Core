# Prompt Strategies Domain

This directory defines the prompt engineering design patterns, reasoning strategies, and context injection guidelines utilized in the Padhaku Ecosystem.

---

## 1. Overview
The strategies folder structures engineering techniques. It governs when and how to implement Zero-Shot, Few-Shot, Chain-of-Thought (CoT), Template Prompting, and Knowledge Grounding patterns.

## 2. Folder Purpose
To optimize reasoning performance. Documenting these strategies provides developers with a clear decision matrix on which pattern (e.g. Few-Shot vs Zero-Shot) to choose depending on task complexity, cost, and latency budgets.

## 3. Design Philosophy
*   **Context Grounded**: Focus on grounding models in validated educational materials, preventing hallucinations.
*   **Cost-Efficient Matching**: Select the least complex strategy that satisfies accuracy requirements to minimize token overhead.
*   **Provider Agnostic**: Strategies are designed to run reliably across different LLM architectures.

## 4. File Descriptions
*   [prompt-strategies.md](file:///a:/GitHub/Padhaku-Core/prompts/strategies/prompt-strategies.md): Specifications, decision matrix, advantages/disadvantages, and use cases for all prompting patterns.

## 5. Examples
For code-level examples of these design patterns, refer to [prompt-strategies.md](file:///a:/GitHub/Padhaku-Core/prompts/strategies/prompt-strategies.md) or [walkthrough.md](file:///C:/Users/ayush/.gemini/antigravity/brain/8f807c24-5eb6-4aaf-bda2-fc4610fdc6bf/walkthrough.md).

## 6. Future Growth
To introduce new reasoning models (such as tree-of-thought/reasoning-loops):
1.  Define the pattern guidelines in `prompt-strategies.md`.
2.  Set token budgets and latency bounds.
3.  Deploy.

## 7. Best Practices
1.  **Grounding First**: Always ground factual tasks in validated academic context.
2.  **Clean Few-Shots**: Keep exemplar counts under 3 to preserve token space.
3.  **CoT for Calculations**: Enforce Chain-of-Thought reasoning steps for all mathematical and coding generation tasks.
