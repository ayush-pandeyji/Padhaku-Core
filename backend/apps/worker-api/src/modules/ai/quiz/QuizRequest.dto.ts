// src/modules/ai/quiz/QuizRequest.dto.ts
export class QuizRequestDto {
  subject!: string;
  branch?: string;
  semester?: string;
  numQuestions!: number;
  difficulty?: 'easy' | 'medium' | 'hard' | 'all';
  topics?: string[];
  creatorId?: string;
  title?: string;
}
