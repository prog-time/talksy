# Route Examples

## Fastify route plugin

Каждая группа эндпоинтов — отдельный Fastify plugin:

```typescript
import type { FastifyInstance } from 'fastify';

import { commentsController } from '../controllers/comments.controller';
import { authMiddleware } from '../middleware/auth.middleware';

const getCommentsSchema = {
  querystring: {
    type: 'object',
    required: ['siteId'],
    properties: {
      siteId: { type: 'string', format: 'uuid' },
      page: { type: 'integer', minimum: 1, default: 1 },
      limit: { type: 'integer', minimum: 1, maximum: 100, default: 20 },
    },
    additionalProperties: false,
  },
};

const createCommentSchema = {
  body: {
    type: 'object',
    required: ['body', 'siteId'],
    properties: {
      body: { type: 'string', minLength: 1, maxLength: 2000 },
      siteId: { type: 'string', format: 'uuid' },
      parentId: { type: 'string', format: 'uuid' },
    },
    additionalProperties: false,
  },
};

export default async function commentsRoutes(fastify: FastifyInstance) {
  // Public — no auth
  fastify.get('/api/comments', {
    schema: getCommentsSchema,
  }, commentsController.getAll);

  // Protected — auth required
  fastify.post('/api/comments', {
    preHandler: [authMiddleware],
    schema: createCommentSchema,
  }, commentsController.create);

  fastify.put('/api/comments/:id', {
    preHandler: [authMiddleware],
  }, commentsController.update);

  fastify.delete('/api/comments/:id', {
    preHandler: [authMiddleware],
  }, commentsController.remove);
}
```

## Health route

```typescript
export default async function healthRoutes(fastify: FastifyInstance) {
  fastify.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });
}
```

## Регистрация routes в app.ts

```typescript
import Fastify from 'fastify';
import commentsRoutes from './routes/comments';
import authRoutes from './routes/auth';
import healthRoutes from './routes/health';

const app = Fastify({ logger: true });

app.register(commentsRoutes);
app.register(authRoutes);
app.register(healthRoutes);

export default app;
```

## Rules

| Rule | Description |
|------|-------------|
| JSON Schema validation | Определяется в route, не в controller |
| `additionalProperties: false` | Отклонять неизвестные поля |
| preHandler для auth | Middleware через массив `preHandler` |
| Default export | Route plugins используют default export |
| Группировка | Один файл = одна группа ресурсов |
