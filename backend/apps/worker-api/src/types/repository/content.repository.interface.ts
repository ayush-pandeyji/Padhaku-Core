import type { ContentItem, CreateContentInput } from '../domain/content.types';

export interface IContentRepository {
  findById(id: string): Promise<ContentItem | null>;
  create(data: CreateContentInput): Promise<ContentItem>;
  updateStatus(id: string, status: ContentItem['status']): Promise<ContentItem>;
}
