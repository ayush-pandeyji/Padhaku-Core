// src/modules/ai/content/notes/INotesEngine.ts
import type { NoteRequest } from '../types/NoteRequest.dto';
import type { ContentResponse } from '../types/ContentResponse';

/**
 * Interface for the Notes Generation Engine.
 * Defines the contract for generating educational notes of various types.
 */
export interface INotesEngine {
  /**
   * Generate notes based on the provided request.
   * @param request - The note generation request containing subject, type, and options
   * @returns A promise resolving to the generated content response
   */
  generate(request: NoteRequest): Promise<ContentResponse>;
}
