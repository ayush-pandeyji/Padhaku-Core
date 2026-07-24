// src/modules/ai/currentaffairs/ICurrentAffairsEngine.ts
import type { CurrentAffairsRequestDto } from './CurrentAffairsRequest.dto';
import type { ContentResponse } from '../content/types/ContentResponse';

export interface CurrentAffairsDigestResult {
  category: string;
  digest: ContentResponse;
  quizId?: string;
  socialPostContent?: string;
  processedAt: string;
}

export interface ICurrentAffairsEngine {
  generateDigest(request: CurrentAffairsRequestDto): Promise<CurrentAffairsDigestResult>;
}
