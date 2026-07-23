import { describe, expect, it } from 'vitest';
import { validateFileMetadata } from '../../../src/storage/validators/storage.validators';
import { ValidationError } from '../../../src/types/errors.types';

describe('Storage Validators', () => {
  it('should pass for supported file formats within size limit', () => {
    expect(() =>
      validateFileMetadata('lecture_notes.pdf', 'application/pdf', 5 * 1024 * 1024),
    ).not.toThrow();
    expect(() => validateFileMetadata('diagram.png', 'image/png', 2 * 1024 * 1024)).not.toThrow();
    expect(() => validateFileMetadata('photo.jpg', 'image/jpeg', 1 * 1024 * 1024)).not.toThrow();
    expect(() => validateFileMetadata('vector.svg', 'image/svg+xml', 500 * 1024)).not.toThrow();
    expect(() =>
      validateFileMetadata(
        'document.docx',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        10 * 1024 * 1024,
      ),
    ).not.toThrow();
    expect(() =>
      validateFileMetadata('archive.zip', 'application/zip', 20 * 1024 * 1024),
    ).not.toThrow();
    expect(() => validateFileMetadata('readme.md', 'text/markdown', 100 * 1024)).not.toThrow();
  });

  it('should throw ValidationError for unsupported file formats', () => {
    expect(() => validateFileMetadata('malicious.exe', 'application/x-msdownload', 1024)).toThrow(
      ValidationError,
    );
  });

  it('should throw ValidationError for files exceeding 50 MB limit', () => {
    const oversized = 55 * 1024 * 1024; // 55 MB
    expect(() => validateFileMetadata('huge_video.pdf', 'application/pdf', oversized)).toThrow(
      ValidationError,
    );
  });
});
