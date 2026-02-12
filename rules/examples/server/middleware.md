# Middleware Examples

## Auth middleware (JWT)

```typescript
import { verifyAccessToken } from '../utils/jwt';

import type { FastifyRequest, FastifyReply } from 'fastify';

export const authMiddleware = async (
  req: FastifyRequest,
  reply: FastifyReply,
): Promise<void> => {
  const authHeader = req.headers.authorization;

  if (!authHeader?.startsWith('Bearer ')) {
    reply.status(401).send({ error: { message: 'Missing or invalid token' } });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
  } catch {
    reply.status(401).send({ error: { message: 'Invalid or expired token' } });
  }
};
```

## JWT utils

```typescript
// src/server/utils/jwt.ts
import jwt from 'jsonwebtoken';

import { env } from '../config/env';

import type { JwtPayload } from '../types';

const ACCESS_TOKEN_EXPIRY = '15m';
const REFRESH_TOKEN_EXPIRY = '7d';

export const signAccessToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: ACCESS_TOKEN_EXPIRY });
};

export const signRefreshToken = (payload: { userId: string }): string => {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: REFRESH_TOKEN_EXPIRY });
};

export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, env.JWT_SECRET) as JwtPayload;
};
```

## Fastify request type extension

```typescript
// src/server/types/fastify.d.ts
import type { JwtPayload } from '../types';

declare module 'fastify' {
  interface FastifyRequest {
    user: JwtPayload;
  }
}
```

## Rate limiting

```typescript
// src/server/app.ts
import rateLimit from '@fastify/rate-limit';

await app.register(rateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

// Per-route override for auth endpoints
fastify.post('/api/auth/login', {
  config: {
    rateLimit: {
      max: 10,
      timeWindow: '1 minute',
    },
  },
}, authController.login);
```

## CORS setup

```typescript
import cors from '@fastify/cors';
import { env } from './config/env';

await app.register(cors, {
  origin: (origin, callback) => {
    if (!origin || env.CORS_ORIGINS.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'), false);
    }
  },
  credentials: true,
});
```

## Rules

| Rule | Description |
|------|-------------|
| preHandler | Auth middleware используется как Fastify preHandler |
| Bearer token | Извлечение из `Authorization: Bearer <token>` |
| req.user | JWT payload добавляется в request |
| Type extension | `fastify.d.ts` расширяет FastifyRequest |
| Rate limiting | Global + per-route override |
| CORS whitelist | Origin проверяется по списку из env |
| Нет бизнес-логики | Middleware только проверяет/отклоняет, не обрабатывает данные |
