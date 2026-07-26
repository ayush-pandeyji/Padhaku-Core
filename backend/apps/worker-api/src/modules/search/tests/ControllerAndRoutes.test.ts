import { describe, expect, it, vi } from 'vitest';
import { createSearchRoutes } from '../routes/SearchRoutes';
import type { ISearchProvider } from '../interfaces/ISearchProvider';

// Mock authGuard and requireRole to bypass actual JWT/crypto verification in tests
vi.mock('../../../auth/middleware/auth.middleware', () => {
  return {
    authGuard: async (c: any, next: any) => {
      await next();
    },
  };
});

vi.mock('../../../auth/middleware/role.middleware', () => {
  return {
    requireRole: () => async (c: any, next: any) => {
      await next();
    },
  };
});

describe('Search Routes & Endpoints API', () => {
  const mockProvider: ISearchProvider = {
    name: 'mock',
    search: vi.fn().mockResolvedValue([]),
    index: vi.fn().mockResolvedValue(undefined),
    update: vi.fn().mockResolvedValue(undefined),
    delete: vi.fn().mockResolvedValue(undefined),
    bulkIndex: vi.fn().mockResolvedValue(undefined),
    bulkDelete: vi.fn().mockResolvedValue(undefined),
    suggest: vi.fn().mockResolvedValue([{ text: 'Calculus', score: 1.0 }]),
    recent: vi.fn().mockResolvedValue([]),
    trending: vi.fn().mockResolvedValue([]),
    healthCheck: vi.fn().mockResolvedValue(true),
    rebuild: vi.fn().mockResolvedValue(undefined),
    indexDocument: vi.fn().mockResolvedValue(undefined),
    deleteDocument: vi.fn().mockResolvedValue(undefined),
    getIndexInfo: vi.fn().mockResolvedValue(null),
  };

  it('GET /health returns healthy status', async () => {
    const app = createSearchRoutes(mockProvider);
    app.use('*', async (c, next) => {
      c.set('principal', { userId: 'usr_test', roles: ['admin'], permissions: [] });
      await next();
    });

    const res = await app.request('/health');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.status).toBe('healthy');
  });

  it('GET /suggestions returns term auto-complete suggestions', async () => {
    const app = createSearchRoutes(mockProvider);
    app.use('*', async (c, next) => {
      c.set('principal', { userId: 'usr_test', roles: ['student'], permissions: [] });
      await next();
    });

    const res = await app.request('/suggestions?q=cal');
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.term).toBe('cal');
  });
});
