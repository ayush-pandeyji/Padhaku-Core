# Personalization and Cognitive Pacing Guide

This guide explains how Padhaku adjusts study speeds and difficulty curves to maximize student engagement and comprehension.

---

## 1. Pacing & Difficulty Calibration Matrix

The `PersonalizationEngine` dynamically adjusts parameters depending on learner metrics:

| Student Performance Metrics | Speed multiplier | Default Difficulty | suggested Pacing Strategy |
| :--- | :--- | :--- | :--- |
| **Accuracy >= 85% & Fast speed** | 0.8x | hard / expert | Challenging conceptual maps |
| **Accuracy between 60%-85%** | 1.0x | medium | Standard progression |
| **Accuracy < 60% & Slow speed** | 1.4x | easy | Fundamental remedial walks |

---

## 2. Dynamic Exam Pacing Shifts
- **GATE Preparations**: Elevates default study modules to `expert` difficulty to align with the high cognitive requirements of numerical answer types (NAT).
- **GTU/Board Preparations**: Focuses on descriptive outline generation and revision guides instead of deep numerical challenges.
