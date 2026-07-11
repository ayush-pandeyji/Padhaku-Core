import { Hono } from 'hono';
import { ContentController } from '../controllers/content.controller';
import { validate } from '../middleware/validation.middleware';
import { D1ContentRepository } from '../repositories/d1/content.d1.repository';
import { createContentSchema } from '../schemas/content.schemas';
import { ContentService } from '../services/content.service';
import type { CustomVariables, Env } from '../types/env.types';

const content = new Hono<{ Bindings: Env; Variables: CustomVariables }>();

// 1. GET /v1/content/:id
content.get('/:id', async (c) => {
  const repo = new D1ContentRepository(c.env.DB);
  const service = new ContentService(repo);
  const controller = new ContentController(service);
  return await controller.getContent(c);
});

// 2. POST /v1/content
content.post('/', validate({ body: createContentSchema }), async (c) => {
  const repo = new D1ContentRepository(c.env.DB);
  const service = new ContentService(repo);
  const controller = new ContentController(service);
  return await controller.createContent(c);
});

// 3. POST /v1/content/:id/publish
content.post('/:id/publish', async (c) => {
  const repo = new D1ContentRepository(c.env.DB);
  const service = new ContentService(repo);
  const controller = new ContentController(service);
  return await controller.publishContent(c);
});

export { content };
