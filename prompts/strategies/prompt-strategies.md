# Prompt Strategies Specification

This document defines the prompt design patterns, context grounding rules, reasoning frameworks, and formatting constraints utilized in the Padhaku Ecosystem.

---

## 1. Overview
Prompt Strategies guide LLM reasoning. Selecting the correct pattern balances generation accuracy, token costs, and response latency.

## 2. Purpose
To establish a clear decision matrix for: Zero-Shot, Few-Shot, Chain-of-Thought, Role Prompting, Template Prompting, Context Injection, Knowledge Grounding, and Output Constraints.

## 3. Scope
Applied globally to all prompt configurations and AI engine pipelines.

---

## 4. Prompting Strategies Matrix

### 4.1 Zero-Shot Prompting
*   **When to Use**: Simple, standard text tasks (e.g. basic spelling checks, summarization of general articles).
*   **When NOT to Use**: Structural JSON generations or multi-step mathematical derivations.
*   **Advantages**: Low latency, minimal token consumption, simple to maintain.
*   **Disadvantages**: High variance in formatting, prone to hallucinations on complex domains.

### 4.2 Few-Shot Prompting
*   **When to Use**: Enforcing structured schemas (JSON), stylistic voice alignment, and complex derivations.
*   **When NOT to Use**: High latency constraint operations where context sizes must be kept minimal.
*   **Advantages**: High consistency, models mirror structural outputs perfectly.
*   **Disadvantages**: Increases token count and costs, potential bias if examples are poorly selected.

### 4.3 Chain-of-Thought (CoT) Prompting
*   **When to Use**: Multi-step mathematical calculations, algorithmic code generation, and logical deductions.
*   **When NOT to Use**: Simple factual retrieval or direct summaries.
*   **Advantages**: Improves calculation accuracy, output derivation is audit-ready for students.
*   **Disadvantages**: Increases response tokens and generation time.

### 4.4 Role Prompting
*   **When to Use**: Personalizing content tone to match target demographics (e.g. portal vs juniors).
*   **When NOT to Use**: Background system utilities (e.g. database migrations, log formatting).
*   **Advantages**: Aligning tone with branding specifications.
*   **Disadvantages**: Prone to style drift if system instructions are not strict.

### 4.5 Context Injection & Knowledge Grounding
*   **When to Use**: Generating syllabus-aligned questions, summarizing textbook chapters, and explaining complex facts.
*   **When NOT to Use**: Creative brainstorming or open-ended tutoring dialogues.
*   **Advantages**: Eliminates factual hallucinations, keeps generations strictly within course limits.
*   **Disadvantages**: Requires RAG database search overhead and increases prompt token payload.

### 4.6 Output Constraints
*   **When to Use**: Interfacing generated data directly with system database pipelines and frontends.
*   **When NOT to Use**: Conversational, open-ended student tutor chats.
*   **Advantages**: Guarantees schema compatibility, prevents markdown parsing crashes.
*   **Disadvantages**: Limits model expressiveness, requires validation retry overhead during failures.

---

## 5. Examples

### Strategy Selector Configuration Specification
```json
{
  "prompt_id": "math-derivative-solver",
  "strategies_applied": [
    "KNOWLEDGE_GROUNDING",
    "CHAIN_OF_THOUGHT",
    "OUTPUT_CONSTRAINTS"
  ],
  "rationale": "High-stakes calculus requires textbook grounding, step-by-step derivations (CoT), and strict JSON structures for KaTeX rendering."
}
```

---

## 6. Design Considerations & Best Practices

### Design Considerations
*   **Reasoning-Capable Models**: For tasks utilizing `CHAIN_OF_THOUGHT`, configure orchestration settings to utilize reasoning-focused engines (e.g., Gemini Pro) to ensure calculation accuracy.
*   **Token Budgets**: Calculate the cost impact of combining multiple strategies (e.g., Grounding + Few-Shot + CoT) to prevent budget depletion on high-traffic endpoints.

### Common Mistakes
*   *Zero-Shot Schema Generations*: Attempting to generate nested JSON outputs without providing few-shot structures, leading to parsing errors.

---

## 7. Future Enhancements
*   **Automated Model Routing**: Gateways that dynamically route prompts to cheaper models (e.g. Flash) for Zero-shot tasks and advanced models (e.g. Pro) for CoT tasks.
*   **Multi-Agent Consensus**: Orchestration loops where generator agents and validation agents collaborate using distinct strategies to verify outputs.
