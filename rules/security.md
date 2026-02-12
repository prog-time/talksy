# Security

## Принципы

1. **Вся авторизация на сервере** — widget не содержит бизнес-логику доступа.
2. **JWT для аутентификации** — stateless, короткий TTL.
3. **Никаких секретов в клиентском коде** — widget не знает о DB, JWT secret и т.д.
4. **Валидация на двух уровнях** — JSON Schema на входе + Prisma constraints в БД.
5. **Rate limiting** — защита от спама и DDoS.

## Аутентификация (JWT)

| Параметр | Значение |
|----------|----------|
| Алгоритм | HS256 |
| TTL access token | 15 минут |
| TTL refresh token | 7 дней |
| Хранение на клиенте | httpOnly cookie (preferred) или localStorage |
| Payload | `{ userId, email, role }` |

### Правила

- JWT secret берётся из `JWT_SECRET` env переменной (минимум 32 символа).
- Refresh token хранится в БД или отдельной таблице (для возможности отзыва).
- При логауте — инвалидация refresh token.
- Пароли хешируются через `bcryptjs` с salt rounds = 12.

## Авторизация (Server-side)

Авторизация реализована в middleware и controllers:

```typescript
// middleware/auth.middleware.ts — проверяет JWT и добавляет user в request
// controllers/*.ts — проверяют роль и владельца ресурса
```

| Правило | Реализация |
|---------|------------|
| Чтение комментариев — все | Нет middleware на GET /api/comments |
| Создание — аутентифицированные | `auth.middleware` на POST |
| Редактирование — автор | Controller проверяет `comment.userId === req.user.userId` |
| Удаление — автор или ADMIN | Controller проверяет владельца или `role === 'ADMIN'` |
| Управление сайтами — ADMIN | `auth.middleware` + проверка `role === 'ADMIN'` |

## Валидация входных данных

### JSON Schema (Fastify)

```typescript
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
```

### Database constraints (Prisma)

- `body` — NOT NULL, длина ограничена CHECK constraint.
- `email` — UNIQUE constraint.
- FK — CASCADE delete, не бывает orphaned records.

## Защита от атак

| Угроза | Защита |
|--------|--------|
| XSS | React escaping по умолчанию. Никогда `dangerouslySetInnerHTML`. Санитизация на сервере. |
| SQL Injection | Prisma — параметризованные запросы. Никаких raw SQL с интерполяцией. |
| CSRF | CORS — только разрешённые домены. SameSite cookie. |
| Brute force | Rate limiting: `@fastify/rate-limit` (100 req/min на auth endpoints). |
| JWT theft | Короткий TTL, httpOnly cookies, refresh token rotation. |
| Mass assignment | `additionalProperties: false` в JSON Schema. Prisma `select` для контроля полей. |
| Spam | Rate limiting + опциональная модерация (MVP v2). |

## CORS

```typescript
fastify.register(cors, {
  origin: (origin, callback) => {
    // Проверка origin по списку разрешённых доменов из sites.domain
    callback(null, isAllowed);
  },
  credentials: true,
});
```

## Environment

```bash
# .env.example
DATABASE_URL=postgresql://user:pass@localhost:5432/comments
JWT_SECRET=your-secret-key-min-32-chars
PORT=3000
NODE_ENV=production
CORS_ORIGINS=https://example.com,https://blog.example.com
```

- `.env` в `.gitignore` — никогда не коммитить.
- `.env.example` — шаблон без реальных значений.
- Валидация env при старте — сервер не запускается без обязательных переменных.
