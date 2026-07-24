import type { SearchDocument } from '../models/SearchDocument';
import type { ISearchQuery } from './ISearchQuery';
import type { ISearchResult } from './ISearchResult';
import type { RecentSearchDTO } from '../dto/RecentSearchDTO';
import type { TrendingSearchDTO } from '../dto/TrendingSearchDTO';
import type { ISearchSuggestion } from './ISearchSuggestion';

/**
 * Pagination metadata output contract.
 */
export interface ISearchPagination {
  page: number;
  limit: number;
  totalHits: number;
  totalPages: number;
  hasMore: boolean;
}

/**
 * Search Query Log input payload.
 */
export interface ISearchQueryLogInput {
  id?: string;
  query: string;
  userId: string;
  platformId: string;
  searchTime?: number;
  executionTimeMs: number;
  resultCount: number;
  device?: string;
  browser?: string;
  country?: string;
  ipAddress?: string;
  searchSource?: string;
  createdAt?: string;
}

/**
 * Query parameters for analytics retrieval.
 */
export interface ISearchAnalyticsOptions {
  startDate?: string;
  endDate?: string;
  platformId?: string;
  limit?: number;
}

/**
 * Search Telemetry Analytics data model.
 */
export interface ISearchAnalyticsData {
  totalQueries: number;
  averageExecutionTimeMs: number;
  zeroHitQueries: number;
  topQueries: Array<{ query: string; count: number }>;
  queriesByDevice: Array<{ device: string; count: number }>;
  queriesByPlatform: Array<{ platformId: string; count: number }>;
}

/**
 * Enterprise Search Repository Interface.
 * Defines contract for data access, provider communication, logging, and analytics data retrieval.
 */
export interface ISearchRepository {
  /** Execute search query through configured provider */
  search(query: ISearchQuery): Promise<ISearchResult[]>;

  /** Index a single document */
  createIndexEntry(doc: SearchDocument): Promise<void>;

  /** Update an existing indexed document */
  updateIndexEntry(id: string, doc: Partial<SearchDocument>): Promise<void>;

  /** Soft-delete or remove an indexed document by ID */
  deleteIndexEntry(id: string): Promise<void>;

  /** Bulk index multiple search documents */
  bulkIndexEntries(docs: SearchDocument[]): Promise<void>;

  /** Bulk update multiple indexed documents */
  bulkUpdateEntries(updates: Array<{ id: string; doc: Partial<SearchDocument> }>): Promise<void>;

  /** Bulk delete multiple indexed document IDs */
  bulkDeleteEntries(ids: string[]): Promise<void>;

  /** Retrieve recent search queries for a user */
  getRecentSearches(userId: string, limit?: number): Promise<RecentSearchDTO[]>;

  /** Retrieve platform-wide trending searches */
  getTrendingSearches(limit?: number): Promise<TrendingSearchDTO[]>;

  /** Write a search query execution log entry */
  logQuery(logInput: ISearchQueryLogInput): Promise<void>;

  /** Retrieve search analytics and telemetry report */
  getAnalyticsData(options?: ISearchAnalyticsOptions): Promise<ISearchAnalyticsData>;
  
  /** Fetch autocomplete suggestions for a term */
  getSuggestions(term: string): Promise<ISearchSuggestion[]>;

  /** Check search provider and database health */
  checkHealth(): Promise<boolean>;

  /** Trigger index rebuild request */
  triggerIndexRebuild(): Promise<void>;
}
