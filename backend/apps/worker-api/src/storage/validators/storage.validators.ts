import { z } from 'zod';
import { ValidationError } from '../../types/errors.types';
import { uuidSchema } from '../../validators/common.validators';

// Supported MIME types map
export const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/svg+xml',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/zip',
  'text/plain',
  'text/markdown',
]);

export const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 Megabytes Cap

/**
 * Validates file MIME format and size limits. Throws ValidationError if violated.
 */
export function validateFileMetadata(_fileName: string, mimeType: string, fileSize: number): void {
  // 1. MIME type validation
  if (!ALLOWED_MIME_TYPES.has(mimeType)) {
    throw new ValidationError(
      `File format '${mimeType}' is not supported. Allowed formats: PDF, PNG, JPG, SVG, DOCX, PPTX, XLSX, ZIP, TXT, Markdown.`,
      undefined,
      'UNSUPPORTED_FILE_FORMAT',
    );
  }

  // 2. File size cap validation
  if (fileSize <= 0 || fileSize > MAX_FILE_SIZE_BYTES) {
    throw new ValidationError(
      `File size (${(fileSize / (1024 * 1024)).toFixed(2)} MB) exceeds the maximum allowed limit of 50 MB.`,
      undefined,
      'FILE_SIZE_EXCEEDED',
    );
  }
}

export const moveAssetSchema = z.object({
  assetId: uuidSchema,
  newStoragePath: z.string().min(1, { message: 'Target storage path is required.' }),
});

export const copyAssetSchema = z.object({
  assetId: uuidSchema,
  targetStoragePath: z.string().min(1, { message: 'Target storage path is required.' }),
});
