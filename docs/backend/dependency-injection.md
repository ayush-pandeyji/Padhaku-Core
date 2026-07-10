# Dependency Injection — Padhaku-Core Backend

This document details the Dependency Injection (DI) and lifecycle management patterns adopted in the Padhaku-Core backend, specifically tailored for Cloudflare Workers' edge serverless environment.

---

## Architectural Context

In a serverless environment like Cloudflare Workers, traditional heavy dependency injection containers (e.g., InversifyJS, Nest.js DI) are avoided because:
1. **Cold Start Overhead**: Heavy reflection-based frameworks increase package bundle size and initialization time, violating the Workers CPU budget.
2. **Short Lifecycles**: Worker instances are created and destroyed dynamically; keeping instance graphs resident in memory is unnecessary.

---

## DI Pattern: Constructor & Factory Functions

Padhaku-Core utilizes **Manual Constructor Injection** facilitated by factory functions. Classes depend on interfaces rather than concrete implementations.

### Class Definition Pattern
```typescript
import { IUserRepository } from './repository';
import { INotificationService } from '../common/notification';

export class UserService {
  constructor(
    private userRepository: IUserRepository,
    private notificationService: INotificationService
  ) {}

  async registerUser(data: any) {
    const user = await this.userRepository.create(data);
    await this.notificationService.sendWelcome(user.email);
    return user;
  }
}
```

### Factory Registration Pattern
Because the Cloudflare environment variables and resource bindings (`D1Database`, `KVNamespace`) are only available during execution inside the fetch handler context, dependencies are constructed dynamically on request entry:

```typescript
import { Hono } from 'hono';
import { D1UserRepository } from './repository';
import { UserService } from './service';
import { CloudflareNotificationService } from '../common/notification';

const users = new Hono<{ Bindings: Env }>();

users.post('/register', async (c) => {
  // 1. Initialize repositories with request-scoped database bindings
  const userRepository = new D1UserRepository(c.env.DB);
  const notificationService = new CloudflareNotificationService(c.env.QUEUE);

  // 2. Inject dependencies into services
  const userService = new UserService(userRepository, notificationService);

  // 3. Delegate execution to service layer
  const body = await c.req.json();
  const user = await userService.registerUser(body);

  return c.json({ success: true, data: user });
});
```

---

## Request-Scoped Lifecycles

Hono Context (`c`) serves as the request-scoped container. It manages properties that must be propagated across the request execution graph without thread leakage:

- **Trace ID**: Propagated via context variables (`c.set('traceId', ...)`).
- **Authenticated User**: Populated by JWT authentication middleware and fetched by downstream handlers (`c.get('user')`).
- **Telemetry Context**: Session parameters captured for structured error logging.

---

## Unit Testing with Mocks

Constructor injection makes unit testing services simple by allowing mock objects to be passed in place of database-bound classes:

```typescript
import { UserService } from './service';
import { IUserRepository } from './repository';

test('UserService.registerUser writes to repository', async () => {
  // Create mock implementation of the repository interface
  const mockUserRepository: jest.Mocked<IUserRepository> = {
    create: jest.fn().mockResolvedValue({ id: '123', email: 'test@example.com' }),
    findById: jest.fn()
  };

  const service = new UserService(mockUserRepository, mockNotificationService);
  await service.registerUser({ email: 'test@example.com' });

  expect(mockUserRepository.create).toHaveBeenCalled();
});
```
