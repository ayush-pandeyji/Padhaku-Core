export type ContentType =
  | 'note'
  | 'assignment'
  | 'quiz'
  | 'question_bank'
  | 'dpp'
  | 'current_affairs'
  | 'magazine'
  | 'pyq'
  | 'announcement'
  | 'study_resource';

export type ContentStatus = 'draft' | 'in_review' | 'published' | 'archived';

export interface ContentItemEntity {
  id: string;
  platformId?: string | null;
  subjectId?: string | null;
  branchId?: string | null;
  title: string;
  slug: string;
  contentType: ContentType;
  status: ContentStatus;
  summary?: string | null;
  body?: string | null;
  version: number;
  parentId?: string | null;
  authorId?: string | null;
  reviewerId?: string | null;
  tags?: string[] | null;
  searchMetadata?: Record<string, unknown> | null;
  aiMetadata?: Record<string, unknown> | null;
  scheduledAt?: string | null;
  publishedAt?: string | null;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ContentVersionEntity {
  id: string;
  contentId: string;
  version: number;
  title: string;
  body?: string | null;
  summary?: string | null;
  createdBy?: string | null;
  createdAt: string;
}

export interface ContentRelationshipEntity {
  id: string;
  sourceContentId: string;
  targetContentId: string;
  relationshipType: 'related' | 'prerequisite' | 'supplementary' | 'parent_child';
  createdAt: string;
}

export interface ContentWithDetails extends ContentItemEntity {
  versions?: ContentVersionEntity[];
  relationships?: ContentRelationshipEntity[];
}

export interface ContentQueryFilters {
  contentType?: ContentType;
  status?: ContentStatus;
  subjectId?: string;
  platformId?: string;
  branchId?: string;
  tag?: string;
  searchQuery?: string;
  page?: number;
  limit?: number;
}
