export interface ContentItem {
  id: string;
  title: string;
  body: string;
  status: 'draft' | 'validating' | 'review' | 'published';
  createdAt: string;
  updatedAt: string;
}

export interface CreateContentInput {
  title: string;
  body: string;
}
