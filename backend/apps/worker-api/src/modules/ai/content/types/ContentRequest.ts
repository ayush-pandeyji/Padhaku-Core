// src/modules/ai/content/types/ContentRequest.ts
import { IsEnum, IsString, IsOptional, IsObject, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ContentType } from './ContentType';

export interface GenerationOptions {
  language?: string; // e.g., 'en', 'hi'
  maxLength?: number;
  formatter?: 'markdown' | 'html' | 'json' | 'plain';
  publish?: 'none' | 'draft' | 'publish';
}

export class ContentRequest {
  @IsEnum(ContentType)
  type!: ContentType;

  @IsString()
  subject!: string;

  @IsString()
  @IsOptional()
  semester?: string;

  @IsString()
  @IsOptional()
  branch?: string;

  @IsObject()
  @IsOptional()
  userPreferences?: Record<string, any>;

  @ValidateNested()
  @IsOptional()
  @Type(() => Object)
  options?: GenerationOptions;
}
