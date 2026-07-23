import type {
  AskDoubtInput,
  AskDoubtOutput,
  QuestionExplanationOutput,
} from '../types/student.types';

export class AIAssistantService {
  /**
   * Future-Ready AI Assistant Interface Contract: Ask Doubts
   */
  public async askDoubt(_input: AskDoubtInput): Promise<AskDoubtOutput> {
    return {
      answerText: 'AI Doubt resolution interface contract ready. AI Engine integration pending.',
      confidenceScore: 0.95,
      suggestedResources: ['res-101', 'res-102'],
    };
  }

  /**
   * Future-Ready AI Assistant Interface Contract: Question Explanation
   */
  public async explainQuestion(questionId: string): Promise<QuestionExplanationOutput> {
    return {
      questionId,
      stepByStepExplanation: [
        'Step 1: Identify given attributes.',
        'Step 2: Apply formula.',
        'Step 3: Calculate final answer.',
      ],
      keyConceptSummary: 'Core concept summary contract.',
    };
  }
}
