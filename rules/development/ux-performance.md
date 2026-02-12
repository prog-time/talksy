# UX & Performance

## UX / UI Rules (Widget)

1. **Loading indicators** — каждая async-операция (загрузка комментариев, отправка, логин) имеет видимый loading state.
2. **Error messages** — понятные сообщения для пользователя. Никаких raw error objects или stack traces.
3. **Optimistic updates** — комментарий добавляется в UI сразу после отправки. Если сервер отклонит — убрать и показать ошибку.
4. **Responsive design** — виджет работает от 320px ширины.
5. **Empty states** — "No comments yet. Be the first!" когда нет комментариев.
6. **Disabled states** — submit button disabled при пустом input или во время запроса.
7. **Character counter** — форма показывает `{current}/{max}` счётчик.

## Performance Rules

### Widget

| Правило | Целевое значение |
|---------|-----------------|
| Bundle size | < 100KB gzipped |
| First meaningful paint | < 500ms после загрузки widget.js |
| Comment submit | < 200ms perceived (optimistic) |

- Widget собирается в один IIFE файл — один HTTP-запрос.
- Никаких лишних зависимостей. React + React DOM — единственные.
- Lazy loading для длинных тредов (future).

### Backend

| Правило | Целевое значение |
|---------|-----------------|
| GET /api/comments latency | < 50ms (p95) |
| POST /api/comments latency | < 100ms (p95) |
| Concurrent connections | 1000+ |

- Fastify — один из самых быстрых Node.js frameworks.
- Prisma queries с `select` / `include` — только нужные поля.
- Индексы на все FK и ORDER BY колонки.
- Rate limiting: 100 req/min на auth, 30 req/min на POST comments.
- Health endpoint `/health` для мониторинга.

## API Response Format

```typescript
// Success
{ "data": { ... } }

// Error
{ "error": { "message": "...", "code": "VALIDATION_ERROR" } }

// List
{ "data": [...], "meta": { "total": 42, "page": 1, "limit": 20 } }
```

## Customization Rules (Widget)

1. **CSS variables** — expose CSS custom properties для цветов, шрифтов.
2. **Themes** — `light` и `dark` через data-attribute или config.
3. **Responsive** — виджет адаптируется под контейнер, не под viewport.

```css
/* widget.css */
:host {
  --cw-primary: #3b82f6;
  --cw-bg: #ffffff;
  --cw-text: #1f2937;
  --cw-border: #e5e7eb;
}

[data-theme="dark"] {
  --cw-bg: #1f2937;
  --cw-text: #f9fafb;
  --cw-border: #374151;
}
```
