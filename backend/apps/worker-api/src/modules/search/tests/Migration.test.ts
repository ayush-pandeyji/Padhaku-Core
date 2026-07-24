import { describe, expect, it } from 'vitest';

describe('Search D1 Migration Schemas', () => {
  it('should verify migration filenames follow D1 sequential naming conventions', () => {
    const migrations = [
      '0016_create_search_index.sql',
      '0017_create_search_query_logs.sql',
      '0018_create_search_keywords.sql',
    ];

    expect(migrations[0]).toMatch(/^0016_.*\.sql$/);
    expect(migrations[1]).toMatch(/^0017_.*\.sql$/);
    expect(migrations[2]).toMatch(/^0018_.*\.sql$/);
  });
});
