# Controller Examples

## Comments controller

```typescript
import { commentsService } from '../services/comments.service';

import type { FastifyRequest, FastifyReply } from 'fastify';
import type { CreateCommentDto, UpdateCommentDto, GetCommentsQuery } from '../types';

const getAll = async (
  req: FastifyRequest<{ Querystring: GetCommentsQuery }>,
  reply: FastifyReply,
): Promise<void> => {
  const { siteId, page, limit } = req.query;
  const result = await commentsService.getAll(siteId, page, limit);
  reply.send({ data: result.comments, meta: { total: result.total, page, limit } });
};

const create = async (
  req: FastifyRequest<{ Body: CreateCommentDto }>,
  reply: FastifyReply,
): Promise<void> => {
  const comment = await commentsService.create({
    ...req.body,
    userId: req.user.userId,
  });
  reply.status(201).send({ data: comment });
};

const update = async (
  req: FastifyRequest<{ Params: { id: string }; Body: UpdateCommentDto }>,
  reply: FastifyReply,
): Promise<void> => {
  const comment = await commentsService.getById(req.params.id);

  if (!comment) {
    reply.status(404).send({ error: { message: 'Comment not found' } });
    return;
  }

  // Authorization: only author can edit
  if (comment.userId !== req.user.userId) {
    reply.status(403).send({ error: { message: 'Forbidden' } });
    return;
  }

  const updated = await commentsService.update(req.params.id, req.body);
  reply.send({ data: updated });
};

const remove = async (
  req: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply,
): Promise<void> => {
  const comment = await commentsService.getById(req.params.id);

  if (!comment) {
    reply.status(404).send({ error: { message: 'Comment not found' } });
    return;
  }

  // Authorization: author or admin
  if (comment.userId !== req.user.userId && req.user.role !== 'ADMIN') {
    reply.status(403).send({ error: { message: 'Forbidden' } });
    return;
  }

  await commentsService.remove(req.params.id);
  reply.status(204).send();
};

export const commentsController = { getAll, create, update, remove };
```

## Auth controller

```typescript
import { authService } from '../services/auth.service';

import type { FastifyRequest, FastifyReply } from 'fastify';
import type { LoginDto, RegisterDto } from '../types';

const register = async (
  req: FastifyRequest<{ Body: RegisterDto }>,
  reply: FastifyReply,
): Promise<void> => {
  const user = await authService.register(req.body);
  reply.status(201).send({ data: { userId: user.id } });
};

const login = async (
  req: FastifyRequest<{ Body: LoginDto }>,
  reply: FastifyReply,
): Promise<void> => {
  const tokens = await authService.login(req.body.email, req.body.password);
  reply.send({ data: tokens });
};

export const authController = { register, login };
```

## Rules

| Rule | Description |
|------|-------------|
| Named export объектом | `export const commentsController = { ... }` |
| Типизированные req/reply | `FastifyRequest<{ Body: Dto }>` |
| Нет Prisma | Controllers вызывают только services |
| Owner check в controller | Проверка `comment.userId === req.user.userId` |
| HTTP status codes | 201 create, 204 delete, 404 not found, 403 forbidden |
| Стандартный response | `{ data: ... }` или `{ error: { message } }` |
