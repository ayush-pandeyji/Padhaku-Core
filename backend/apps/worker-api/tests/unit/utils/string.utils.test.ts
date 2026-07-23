import { describe, expect, it } from 'vitest';
import { escapeHtml, slugify, truncate } from '../../../src/utils/string.utils';

describe('String Utilities', () => {
  describe('slugify', () => {
    it('should convert standard strings to kebab-case', () => {
      expect(slugify('Hello World')).toBe('hello-world');
      expect(slugify('B-Tree Indexing and Storage!')).toBe('b-tree-indexing-and-storage');
      expect(slugify('  Trim Spaces  ')).toBe('trim-spaces');
    });

    it('should handle special character exclusions', () => {
      expect(slugify('U.P.S.C. Prelims 2026')).toBe('upsc-prelims-2026');
      expect(slugify('C++ Programming')).toBe('c-programming');
    });
  });

  describe('escapeHtml', () => {
    it('should escape dangerous characters', () => {
      expect(escapeHtml('<script>alert("XSS")</script>')).toBe(
        '&lt;script&gt;alert(&quot;XSS&quot;)&lt;&#x2F;script&gt;',
      );
      expect(escapeHtml("User's & password")).toBe('User&#x27;s &amp; password');
    });
  });

  describe('truncate', () => {
    it('should truncate strings to correct limit and append suffix', () => {
      expect(truncate('The quick brown fox', 12)).toBe('The quick...');
      expect(truncate('The quick brown fox', 13)).toBe('The quick ...');
    });

    it('should leave strings under maximum limit unaffected', () => {
      expect(truncate('Hello', 10)).toBe('Hello');
    });
  });
});
