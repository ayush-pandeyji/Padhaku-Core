import { describe, expect, it, vi } from 'vitest';
import { D1SearchProvider } from '../providers/D1SearchProvider';

describe('Search Pagination Strategy', () => {
  it('applies LIMIT and OFFSET to D1 query prepared statements', async () => {
    const bindSpy = vi.fn().mockReturnThis();
    const mockDb = {
      prepare: vi.fn().mockReturnThis(),
      bind: bindSpy,
      all: vi.fn().mockResolvedValue({ results: [] }),
    } as unknown as D1Database;

    const provider = new D1SearchProvider(mockDb);
    await provider.search({
      term: 'physics',
      options: { limit: 15, offset: 30 },
    });

    expect(mockDb.prepare).toHaveBeenCalledWith(
      expect.stringContaining('LIMIT ? OFFSET ?'),
    );
    expect(bindSpy).toHaveBeenCalledWith(
      '%physics%',
      '%physics%',
      '%physics%',
      '%physics%',
      15,
      30,
    );
  });
});
