import { describe, expect, it, vi } from 'vitest';
import { BaseRepository } from '../../../src/lib/db/base.repository';

// Define a test model and mock repository subclass to test the abstract BaseRepository
interface TestItem {
  id: string;
  name: string;
  isActive: boolean;
}

class TestRepository extends BaseRepository<
  TestItem,
  Omit<TestItem, 'id'> & { id?: string },
  Partial<Omit<TestItem, 'id'>>
> {
  constructor(db: D1Database) {
    super(db, 'test_items');
  }
}

describe('BaseRepository', () => {
  it('should find by ID successfully', async () => {
    const mockDb = {
      prepare: vi.fn().mockReturnThis(),
      bind: vi.fn().mockReturnThis(),
      first: vi.fn().mockResolvedValue({ id: 'item-1', name: 'Test Object', is_active: 1 }),
    };

    const repo = new TestRepository(mockDb as unknown as D1Database);
    const result = await repo.findById('item-1');

    expect(mockDb.prepare).toHaveBeenCalledWith("SELECT * FROM test_items WHERE id = ?");
    expect(mockDb.bind).toHaveBeenCalledWith('item-1');
    expect(result).toEqual({ id: 'item-1', name: 'Test Object', isActive: 1 });
  });

  it('should find all with filters and ordering', async () => {
    const mockDb = {
      prepare: vi.fn().mockReturnThis(),
      bind: vi.fn().mockReturnThis(),
      all: vi.fn().mockResolvedValue({
        results: [{ id: 'item-1', name: 'Test Object', is_active: 1 }],
      }),
    };

    const repo = new TestRepository(mockDb as unknown as D1Database);
    const result = await repo.findAll({
      filters: { isActive: true },
      orderBy: 'name',
      orderDirection: 'DESC',
      limit: 10,
      offset: 0,
    });

    expect(mockDb.prepare).toHaveBeenCalledWith(
      "SELECT * FROM test_items WHERE is_active = ? ORDER BY name DESC LIMIT 10 OFFSET 0",
    );
    expect(mockDb.bind).toHaveBeenCalledWith(1);
    expect(result).toEqual([{ id: 'item-1', name: 'Test Object', isActive: 1 }]);
  });

  it('should create new records successfully', async () => {
    const mockDb = {
      prepare: vi.fn().mockReturnThis(),
      bind: vi.fn().mockReturnThis(),
      run: vi.fn().mockResolvedValue({ meta: { changes: 1 } }),
      // Mock findById called internally inside create verification
      first: vi.fn().mockResolvedValue({ id: 'new-id', name: 'New Item', is_active: 0 }),
    };

    const repo = new TestRepository(mockDb as unknown as D1Database);
    const result = await repo.create({ id: 'new-id', name: 'New Item', isActive: false });

    expect(mockDb.prepare).toHaveBeenNthCalledWith(
      1,
      "INSERT INTO test_items (id, name, is_active) VALUES (?, ?, ?)",
    );
    expect(mockDb.bind).toHaveBeenNthCalledWith(1, 'new-id', 'New Item', 0);
    expect(result).toEqual({ id: 'new-id', name: 'New Item', isActive: 0 });
  });

  it('should update records successfully', async () => {
    const mockDb = {
      prepare: vi.fn().mockReturnThis(),
      bind: vi.fn().mockReturnThis(),
      run: vi.fn().mockResolvedValue({ meta: { changes: 1 } }),
      // Mock findById called internally inside update verification
      first: vi.fn().mockResolvedValue({ id: 'item-1', name: 'Updated Item', is_active: 1 }),
    };

    const repo = new TestRepository(mockDb as unknown as D1Database);
    const result = await repo.update('item-1', { name: 'Updated Item', isActive: true });

    expect(mockDb.prepare).toHaveBeenNthCalledWith(
      1,
      "UPDATE test_items SET name = ?, is_active = ? WHERE id = ?",
    );
    expect(mockDb.bind).toHaveBeenNthCalledWith(1, 'Updated Item', 1, 'item-1');
    expect(result).toEqual({ id: 'item-1', name: 'Updated Item', isActive: 1 });
  });

  it('should delete records successfully', async () => {
    const mockDb = {
      prepare: vi.fn().mockReturnThis(),
      bind: vi.fn().mockReturnThis(),
      run: vi.fn().mockResolvedValue({ meta: { changes: 1 } }),
    };

    const repo = new TestRepository(mockDb as unknown as D1Database);
    const result = await repo.delete('item-1');

    expect(mockDb.prepare).toHaveBeenCalledWith("DELETE FROM test_items WHERE id = ?");
    expect(mockDb.bind).toHaveBeenCalledWith('item-1');
    expect(result).toBe(true);
  });
});
