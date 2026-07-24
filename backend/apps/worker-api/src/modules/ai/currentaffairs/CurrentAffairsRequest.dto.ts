// src/modules/ai/currentaffairs/CurrentAffairsRequest.dto.ts
export class CurrentAffairsRequestDto {
  category!: string;
  date?: string;
  numStories!: number;
  language?: string;
  generateQuiz?: boolean;
  generateSocialPosts?: boolean;
}
