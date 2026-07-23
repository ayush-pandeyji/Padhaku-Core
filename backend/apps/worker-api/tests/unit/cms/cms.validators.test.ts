import { describe, expect, it } from 'vitest';
import {
  createContentSchema,
  searchQuerySchema,
  updateContentSchema,
} from '../../../src/cms/validators/cms.validators';

describe('CMS Validators', () => {
  describe('createContentSchema', () => {
    it('should validate all 10 supported content types', () => {
      const validTypes = [
        'note',
        'assignment',
        'quiz',
        'question_bank',
        'dpp',
        'current_affairs',
        'magazine',
        'pyq',
        'announcement',
        'study_resource',
      ];

      for (const contentType of validTypes) {
        const payload = {
          title: `Sample Title for ${contentType}`,
          contentType,
          summary: 'Summary description text',
          body: '# Content Body Markdown',
          tags: ['btech', 'cse'],
        };
        expect(createContentSchema.safeParse(payload).success).toBe(true);
      }
    });

    it('should reject invalid content type strings', () => {
      const payload = {
        title: 'Invalid Type Content',
        contentType: 'invalid_type',
      };
      expect(createContentSchema.safeParse(payload).success).toBe(false);
    });
  });

  describe('updateContentSchema', () => {
    it('should validate partial content updates', () => {
      const payload = {
        title: 'Updated Note Title',
        tags: ['updated', 'tag'],
      };
      expect(updateContentSchema.safeParse(payload).success).toBe(true);
    });
  });

  describe('searchQuerySchema', () => {
    it('should validate keyword search queries', () => {
      const query = {
        q: 'operating system',
        contentType: 'note',
        page: '1',
        limit: '10',
      };
      expect(searchQuerySchema.safeParse(query).success).toBe(true);
    });
  });
});
