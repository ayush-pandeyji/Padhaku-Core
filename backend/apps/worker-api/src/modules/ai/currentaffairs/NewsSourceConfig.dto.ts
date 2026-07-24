// src/modules/ai/currentaffairs/NewsSourceConfig.dto.ts
export class NewsSourceConfigDto {
  name!: string;
  url!: string;
  type!: 'rss' | 'json' | 'html';
  active!: boolean;
}
