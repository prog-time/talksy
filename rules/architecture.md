# Architecture

## Обзор

Self-hosted монолитный комментариевый сервис. Один npm-пакет включает backend, widget, admin, миграции, сборку и конфиги.

```
Сайт владельца          Comments App Server          PostgreSQL
┌──────────────┐       ┌─────────────────────┐       ┌──────────┐
│  <script>    │──────>│  Fastify API        │──────>│  Prisma  │
│  widget-     │       │  /api/comments      │       │  Schema  │
│  loader.js   │       │  /api/auth          │       │          │
│              │<──────│  /api/sites         │<──────│  3 tables│
│  Widget UI   │       │  static: widget.js  │       └──────────┘
└──────────────┘       └─────────────────────┘
```

## Структура проекта

```
comments-app/
│
├── package.json
├── tsconfig.json
├── .env.example
├── docker-compose.yml
├── Dockerfile
│
├── prisma/
│   ├── schema.prisma
│   └── migrations/
│
├── src/
│   ├── server/
│   │   ├── index.ts              # точка входа backend
│   │   ├── app.ts                # инициализация Fastify
│   │   ├── routes/
│   │   │   ├── comments.ts
│   │   │   ├── auth.ts
│   │   │   └── health.ts
│   │   ├── controllers/
│   │   │   ├── comments.controller.ts
│   │   │   └── auth.controller.ts
│   │   ├── services/
│   │   │   ├── comments.service.ts
│   │   │   └── auth.service.ts
│   │   ├── middleware/
│   │   │   ├── auth.middleware.ts
│   │   │   └── rate-limit.ts
│   │   ├── utils/
│   │   │   ├── jwt.ts
│   │   │   └── logger.ts
│   │   └── config/
│   │       └── env.ts
│   │
│   ├── widget/
│   │   ├── main.tsx              # точка входа виджета
│   │   ├── App.tsx
│   │   ├── components/
│   │   │   ├── CommentList.tsx
│   │   │   ├── CommentForm.tsx
│   │   │   └── CommentItem.tsx
│   │   ├── api/
│   │   │   └── client.ts         # fetch к backend
│   │   └── styles/
│   │       └── widget.css
│   │
│   └── admin/                    # MVP v2
│       ├── main.tsx
│       └── pages/
│
├── public/
│   └── widget-loader.js          # скрипт для подключения на сайт
│
├── dist/
│   ├── server/
│   └── widget/
│
└── scripts/
    ├── build-widget.ts
    ├── seed.ts
    └── create-site.ts
```

## Слои и зависимости

### Backend (src/server/)

```
routes → controllers → services → Prisma Client → PostgreSQL
                  ↓
            middleware (auth, rate-limit)
```

| Слой | Ответственность |
|------|-----------------|
| `routes/` | Определение эндпоинтов, валидация входных данных (JSON Schema) |
| `controllers/` | Обработка request/response, вызов сервисов, формирование ответа |
| `services/` | Бизнес-логика, работа с Prisma, никаких HTTP-объектов |
| `middleware/` | Аутентификация (JWT), rate limiting, CORS |
| `utils/` | Чистые утилиты: JWT, logger |
| `config/` | Парсинг и валидация env переменных |

### Widget (src/widget/)

```
components → api/client.ts → fetch() → Backend API
```

| Слой | Ответственность |
|------|-----------------|
| `components/` | UI компоненты виджета |
| `api/client.ts` | HTTP-клиент к backend API |
| `styles/` | CSS виджета (TailwindCSS) |

### Admin (src/admin/) — MVP v2

Отдельное React-приложение для управления сайтами, модерации, аналитики.

## Правила архитектуры

| # | Правило |
|---|---------|
| 1 | **Единственная точка доступа к БД** — только `src/server/services/` через Prisma Client |
| 2 | **Controllers не знают о Prisma** — работают только через services |
| 3 | **Widget не знает о backend-деталях** — общается только через `api/client.ts` |
| 4 | **Services не знают о HTTP** — не принимают request/reply, только чистые данные |
| 5 | **Один компонент = один файл**, имя файла = имя компонента |
| 6 | **Middleware — чистые функции** Fastify preHandler, без бизнес-логики |
| 7 | **Нет циклических импортов** между слоями |
| 8 | **Widget собирается в один файл** `dist/widget/widget.js` и отдаётся как статика |

## Потоки данных

### Отправка комментария

```
Widget CommentForm
  → api/client.ts POST /api/comments
    → auth.middleware (проверка JWT)
    → comments.controller (валидация)
      → comments.service (бизнес-логика)
        → Prisma create()
    → 201 { comment }
  → Widget обновляет список
```

### Загрузка виджета на сайт

```
1. Владелец вставляет: <script src="https://host/widget-loader.js" data-site="blog">
2. widget-loader.js:
   - создаёт контейнер <div>
   - загружает widget.js
   - передаёт siteId
3. Widget рендерится в контейнер
4. Widget делает GET /api/comments?siteId=blog
```
