// src/modules/ai/content/types/ContentResponse.ts
import { ContentType } from './ContentType';

export interface GenerationMetadata {
  provider: string;
  promptVersion: string;
  qualityScore: number;
  generatedAt: string; // ISO timestamp
}

export interface ContentResponse {
  type: ContentType;
  content: string; // formatted output
  metadata: GenerationMetadata;
  // optional IDs for stored drafts/published items
  draftId?: string;
  cmsId?: string;
}
