import type { QuestionOptionEntity, QuizQuestionEntity } from '../types/assessment.types';

export interface EvaluationResult {
  isCorrect: boolean;
  isUnattempted: boolean;
  marksAwarded: number;
}

export class ScoringEngine {
  /**
   * Evaluates a user's answer response against a question's correct options and returns scoring details.
   */
  public evaluateResponse(
    question: QuizQuestionEntity,
    userResponseJson?: string | null,
  ): EvaluationResult {
    if (!userResponseJson || userResponseJson.trim() === '') {
      return { isCorrect: false, isUnattempted: true, marksAwarded: 0 };
    }

    let parsedResponse: unknown = userResponseJson;
    try {
      parsedResponse = JSON.parse(userResponseJson);
    } catch {
      // Treat as raw string response
      parsedResponse = userResponseJson;
    }

    const options = question.options || [];
    const correctOptions = options.filter((opt) => opt.isCorrect);
    const positiveMarks = question.marks || 4;
    const negativeMarks = question.negativeMarks || 1;

    switch (question.questionType) {
      case 'single_choice':
      case 'true_false': {
        const selectedId = Array.isArray(parsedResponse)
          ? parsedResponse[0]
          : String(parsedResponse);
        const isMatch = correctOptions.some(
          (opt) =>
            opt.id === selectedId || opt.optionText.toLowerCase() === selectedId.toLowerCase(),
        );

        if (isMatch) {
          return { isCorrect: true, isUnattempted: false, marksAwarded: positiveMarks };
        }
        return { isCorrect: false, isUnattempted: false, marksAwarded: -negativeMarks };
      }

      case 'multiple_choice': {
        const selectedIds: string[] = Array.isArray(parsedResponse)
          ? parsedResponse.map(String)
          : [String(parsedResponse)];
        const correctIds = new Set(correctOptions.map((opt) => opt.id));

        let correctCount = 0;
        let incorrectCount = 0;

        for (const id of selectedIds) {
          if (correctIds.has(id)) {
            correctCount++;
          } else {
            incorrectCount++;
          }
        }

        // If student picked any wrong choice -> penalty
        if (incorrectCount > 0) {
          return { isCorrect: false, isUnattempted: false, marksAwarded: -negativeMarks };
        }

        // Exact match of all correct options
        if (correctCount === correctIds.size) {
          return { isCorrect: true, isUnattempted: false, marksAwarded: positiveMarks };
        }

        // Partial marking for subset of correct choices
        if (correctCount > 0) {
          const partialRatio = correctCount / correctIds.size;
          const partialMarks = Number((positiveMarks * partialRatio).toFixed(2));
          return { isCorrect: true, isUnattempted: false, marksAwarded: partialMarks };
        }

        return { isCorrect: false, isUnattempted: false, marksAwarded: -negativeMarks };
      }

      case 'fill_blank': {
        const userText = String(parsedResponse).trim().toLowerCase();
        const isMatch = correctOptions.some(
          (opt) => opt.optionText.trim().toLowerCase() === userText,
        );

        if (isMatch) {
          return { isCorrect: true, isUnattempted: false, marksAwarded: positiveMarks };
        }
        return { isCorrect: false, isUnattempted: false, marksAwarded: -negativeMarks };
      }

      case 'numerical': {
        const userVal = Number(parsedResponse);
        const targetOpt = correctOptions[0];
        const targetVal = targetOpt ? Number(targetOpt.optionText) : Number.NaN;

        if (
          !Number.isNaN(userVal) &&
          !Number.isNaN(targetVal) &&
          Math.abs(userVal - targetVal) < 0.0001
        ) {
          return { isCorrect: true, isUnattempted: false, marksAwarded: positiveMarks };
        }
        return { isCorrect: false, isUnattempted: false, marksAwarded: -negativeMarks };
      }

      default: {
        // Fallback matching for other question types
        const userStr = String(parsedResponse).trim().toLowerCase();
        const isMatch = correctOptions.some(
          (opt) => opt.optionText.trim().toLowerCase() === userStr,
        );

        if (isMatch) {
          return { isCorrect: true, isUnattempted: false, marksAwarded: positiveMarks };
        }
        return { isCorrect: false, isUnattempted: false, marksAwarded: 0 };
      }
    }
  }
}
