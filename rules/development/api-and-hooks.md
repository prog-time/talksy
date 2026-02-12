# API & Hooks

## Backend API (src/server/)

### Endpoints

| Method | Endpoint | Auth | Описание |
|--------|----------|------|----------|
| GET | `/api/comments?siteId=xxx` | No | Получить комментарии сайта |
| POST | `/api/comments` | JWT | Создать комментарий |
| PUT | `/api/comments/:id` | JWT (owner) | Обновить комментарий |
| DELETE | `/api/comments/:id` | JWT (owner/admin) | Удалить комментарий |
| POST | `/api/auth/register` | No | Регистрация |
| POST | `/api/auth/login` | No | Логин (получить JWT) |
| POST | `/api/auth/refresh` | Refresh token | Обновить access token |
| POST | `/api/auth/logout` | JWT | Логаут (инвалидировать refresh) |
| GET | `/health` | No | Health check |

### Слой Routes

Routes определяют эндпоинты, JSON Schema валидацию и middleware:

```typescript
export default async function commentsRoutes(fastify: FastifyInstance) {
  fastify.get('/api/comments', { schema: getCommentsSchema }, commentsController.getAll);
  fastify.post('/api/comments', {
    preHandler: [authMiddleware],
    schema: createCommentSchema,
  }, commentsController.create);
}
```

Правила:
- Один файл routes = одна группа эндпоинтов.
- Валидация через JSON Schema, не в controller.
- Middleware указывается в `preHandler`.

### Слой Controllers

Controllers обрабатывают request/response и вызывают services:

```typescript
const create = async (req: FastifyRequest<{ Body: CreateCommentDto }>, reply: FastifyReply) => {
  const comment = await commentsService.create({
    ...req.body,
    userId: req.user.userId,
  });
  reply.status(201).send(comment);
};
```

Правила:
- Controllers знают о HTTP (req, reply, status codes).
- Controllers НЕ знают о Prisma или БД.
- Controllers проверяют авторизацию (owner/admin) после получения ресурса.
- Один controller на группу ресурсов.

### Слой Services

Services содержат бизнес-логику и работают с Prisma:

```typescript
const create = async (data: CreateCommentInput): Promise<Comment> => {
  const comment = await prisma.comment.create({
    data: {
      body: data.body,
      siteId: data.siteId,
      userId: data.userId,
      parentId: data.parentId,
    },
    include: { user: true },
  });
  return comment;
};
```

Правила:
- Services НЕ знают о HTTP — не принимают request/reply.
- Services — единственный слой, работающий с Prisma.
- Каждый метод возвращает типизированный результат.
- Ошибки бросаются как обычные Error (controller ловит и отвечает).

## Widget API Client (src/widget/api/client.ts)

Единственный способ виджета общаться с backend:

```typescript
const handleResponse = async (res: Response) => {
  if (!res.ok) {
    const error = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(error.message || 'Request failed');
  }
  return res.json();
};

export const api = {
  getComments: (siteId: string): Promise<Comment[]> =>
    fetch(`${API_URL}/api/comments?siteId=${siteId}`).then(handleResponse),

  postComment: (body: string, siteId: string, token: string): Promise<Comment> =>
    fetch(`${API_URL}/api/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ body, siteId }),
    }).then(handleResponse),

  login: (email: string, password: string): Promise<AuthResponse> =>
    fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    }).then(handleResponse),
};
```

Правила:
- Единый `api` объект, не отдельные функции.
- Всегда проверять `res.ok` и бросать ошибку.
- JWT token передаётся в `Authorization: Bearer` header.
- Базовый URL берётся из конфига виджета.

## Widget State Management

Виджет не использует hooks как отдельный слой. Вместо этого:
- `App.tsx` загружает данные через `api/client.ts` и хранит в `useState`.
- Данные и callbacks передаются через props.
- `useEffect` для начальной загрузки.
- `useCallback` для стабильных ссылок на функции.
