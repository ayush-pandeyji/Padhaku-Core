// src/modules/ai/content/types/ContentRequest.ts
import { ContentType } from './ContentType';

export interface GenerationOptions {
  language?: string; // e.g., 'en', 'hi'
  maxLength?: number;
  formatter?: 'markdown' | 'html' | 'json' | 'plain';
  publish?: 'none' | 'draft' | 'publish';
}

export class ContentRequest {
  type!: ContentType;
  subject!: string;
  semester?: string;
  branch?: string;
  userPreferences?: Record<string, any>;
  options?: GenerationOptions;
}
