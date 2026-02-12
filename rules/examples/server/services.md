# Service Examples

## Comments service

```typescript
import { prisma } from '../config/prisma';

import type { Comment, CreateCommentInput, UpdateCommentInput } from '../types';

const getAll = async (
  siteId: string,
  page: number = 1,
  limit: number = 20,
): Promise<{ comments: Comment[]; total: number }> => {
  const [comments, total] = await Promise.all([
    prisma.comment.findMany({
      where: { siteId, status: 'VISIBLE' },
      include: {
        user: { select: { id: true, displayName: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.comment.count({ where: { siteId, status: 'VISIBLE' } }),
  ]);

  return { comments, total };
};

const getById = async (id: string): Promise<Comment | null> => {
  return prisma.comment.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, displayName: true, avatarUrl: true } },
    },
  });
};

const create = async (data: CreateCommentInput): Promise<Comment> => {
  const comment = await prisma.comment.create({
    data: {
      body: data.body.trim(),
      siteId: data.siteId,
      userId: data.userId,
      parentId: data.parentId,
    },
    include: {
      user: { select: { id: true, displayName: true, avatarUrl: true } },
    },
  });
  return comment;
};

const update = async (id: string, data: UpdateCommentInput): Promise<Comment> => {
  return prisma.comment.update({
    where: { id },
    data: { body: data.body?.trim() },
    include: {
      user: { select: { id: true, displayName: true, avatarUrl: true } },
    },
  });
};

const remove = async (id: string): Promise<void> => {
  await prisma.comment.delete({ where: { id } });
};

export const commentsService = { getAll, getById, create, update, remove };
```

## Auth service

```typescript
import bcrypt from 'bcryptjs';

import { prisma } from '../config/prisma';
import { signAccessToken, signRefreshToken } from '../utils/jwt';

import type { RegisterDto, AuthTokens } from '../types';

const SALT_ROUNDS = 12;

const register = async (data: RegisterDto) => {
  const passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      displayName: data.displayName,
    },
  });

  return user;
};

const login = async (email: string, password: string): Promise<AuthTokens> => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error('Invalid credentials');

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new Error('Invalid credentials');

  const accessToken = signAccessToken({ userId: user.id, email: user.email, role: user.role });
  const refreshToken = signRefreshToken({ userId: user.id });

  return { accessToken, refreshToken };
};

export const authService = { register, login };
```

## Prisma client singleton

```typescript
// src/server/config/prisma.ts
import { PrismaClient } from '@prisma/client';

export const prisma = new PrismaClient();
```

## Rules

| Rule | Description |
|------|-------------|
| Нет HTTP объектов | Services не знают о request/reply |
| Чистые данные на входе | Принимают DTO/interfaces, не req.body |
| Typed return | Каждый метод возвращает типизированный Promise |
| Trim input | `body.trim()` при создании комментария |
| Select для user | Не возвращать `passwordHash` и другие секретные поля |
| Один PrismaClient | Синглтон в `config/prisma.ts` |
| Ошибки через throw | Service бросает Error, controller ловит |
