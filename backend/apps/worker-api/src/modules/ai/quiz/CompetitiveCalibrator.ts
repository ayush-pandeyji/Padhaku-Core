// src/modules/ai/quiz/CompetitiveCalibrator.ts
import { LatexValidator } from '../../../utils/latex.validator';

export interface CalibrationResult {
  isMathValid: boolean;
  mathErrors: string[];
  bloomsLevel: number; // 1-6
  bloomsName: string; // e.g., "Apply"
  examPatternAligned: boolean;
  alignmentMessages: string[];
}

export class CompetitiveCalibrator {
  /**
   * Calibrate a single question with LaTeX, Blooms complexity level, and Exam pattern checks.
   */
  public static calibrate(
    question: {
      questionBody: string;
      questionType: string;
      marks: number;
      negativeMarks: number;
      options?: Array<{ optionText: string }>;
    },
    targetExam: 'GATE' | 'JEE' | 'NEET' | 'GENERAL' = 'GENERAL',
  ): CalibrationResult {
    const alignmentMessages: string[] = [];

    // 1. Math / LaTeX validation
    const mathErrors: string[] = [];
    const bodyMath = LatexValidator.validate(question.questionBody);
    if (!bodyMath.isValid) {
      mathErrors.push(...bodyMath.errors.map((e) => `Body: ${e}`));
    }

    if (question.options) {
      question.options.forEach((opt, idx) => {
        const optMath = LatexValidator.validate(opt.optionText);
        if (!optMath.isValid) {
          mathErrors.push(...optMath.errors.map((e) => `Option ${idx + 1}: ${e}`));
        }
      });
    }

    // 2. Blooms Level Classification
    const { level, name } = this.classifyBlooms(question.questionBody);

    // 3. Exam Pattern Check
    let patternAligned = true;
    const type = question.questionType.toLowerCase();

    if (targetExam === 'GATE') {
      // GATE allows single_choice, multiple_choice (MSQ), and numerical (NAT)
      const allowed = ['single_choice', 'multiple_choice', 'numerical'];
      if (!allowed.includes(type)) {
        patternAligned = false;
        alignmentMessages.push(
          `GATE pattern does not support question type: ${question.questionType}.`,
        );
      }
      // Check negative marking: 1/3 of marks for single choice, 0 for others
      if (
        type === 'single_choice' &&
        Math.abs(question.negativeMarks - question.marks / 3) > 0.05
      ) {
        alignmentMessages.push(
          `GATE single choice negative marks should be approximately 1/3 of marks.`,
        );
      } else if (
        (type === 'multiple_choice' || type === 'numerical') &&
        question.negativeMarks !== 0
      ) {
        alignmentMessages.push(`GATE MSQ/NAT questions must have 0 negative marks.`);
      }
    } else if (targetExam === 'JEE') {
      // JEE allows single_choice and numerical
      const allowed = ['single_choice', 'numerical'];
      if (!allowed.includes(type)) {
        patternAligned = false;
        alignmentMessages.push(
          `JEE pattern does not support question type: ${question.questionType}.`,
        );
      }
    } else if (targetExam === 'NEET') {
      // NEET only allows single_choice
      if (type !== 'single_choice') {
        patternAligned = false;
        alignmentMessages.push(`NEET only supports single choice questions.`);
      }
    }

    return {
      isMathValid: mathErrors.length === 0,
      mathErrors,
      bloomsLevel: level,
      bloomsName: name,
      examPatternAligned: patternAligned,
      alignmentMessages,
    };
  }

  /**
   * Helper to map question body keywords to Blooms cognitive taxonomy.
   */
  private static classifyBlooms(body: string): { level: number; name: string } {
    const text = body.toLowerCase();

    // Level 6: Create/Design
    if (/\b(design|create|formulate|construct|develop|compose|generate)\b/.test(text)) {
      return { level: 6, name: 'Create' };
    }
    // Level 5: Evaluate/Justify
    if (/\b(evaluate|justify|critique|verify|defend|judge|appraise)\b/.test(text)) {
      return { level: 5, name: 'Evaluate' };
    }
    // Level 4: Analyze/Compare
    if (
      /\b(analyze|compare|contrast|differentiate|distinguish|examine|differentiate)\b/.test(text)
    ) {
      return { level: 4, name: 'Analyze' };
    }
    // Level 3: Apply/Solve
    if (/\b(solve|calculate|apply|execute|compute|determine|find)\b/.test(text)) {
      return { level: 3, name: 'Apply' };
    }
    // Level 2: Understand/Explain
    if (/\b(explain|describe|interpret|summarize|classify|illustrate)\b/.test(text)) {
      return { level: 2, name: 'Understand' };
    }
    // Level 1: Remember/Recall (Default)
    return { level: 1, name: 'Remember' };
  }
}
