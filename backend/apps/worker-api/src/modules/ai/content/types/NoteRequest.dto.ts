// src/modules/ai/content/types/NoteRequest.dto.ts
import { ContentRequest } from './ContentRequest';
import { NoteType } from './NoteType.enum';

export class NoteRequest extends ContentRequest {
  noteType!: NoteType;
  university?: string;
}
