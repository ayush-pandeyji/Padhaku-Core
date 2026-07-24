import type { SearchEntityType } from '../types/SearchTypes';

/**
 * Unified SearchDocument model representing any domain entity in the Enterprise Search Engine.
 * 
 * Open/Closed Principle: Extensible for vector search, AI scoring, OCR, and voice transcripts
 * without altering core schema contracts.
 */
export interface SearchDocument {
  // Identity
  id: string;
  entityType: SearchEntityType | string;
  entityId: string;
  platformId: string;

  // Searchable Text & Summaries
  title: string;
  summary?: string;
  description?: string;
  content: string;
  searchableContent: string;
  keywords?: string[];
  tags?: string[];

  // Taxonomy & Metadata
  subject?: string;
  branch?: string;
  semester?: number;
  authorId?: string;
  authorName?: string;
  metadata?: Record<string, unknown>;

  // Security & Access Control
  visibility?: 'public' | 'private' | 'restricted' | 'internal';
  status?: 'active' | 'draft' | 'archived' | 'deleted';
  rolesAllowed?: string[];

  // Popularity & Analytics
  popularityScore?: number;
  viewCount?: number;

  // Localization & System Details
  language?: string;
  searchVersion?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;

  // Future AI & Multi-Modal Placeholders
  embedding?: number[];
  vectorId?: string;
  aiScore?: number;
  semanticScore?: number;
  ocrText?: string;
  voiceTranscript?: string;
}
