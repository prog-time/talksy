# Tech Stack

## Основные технологии

| Категория | Технология | Версия |
|-----------|-----------|--------|
| Runtime | Node.js | 20+ |
| Backend framework | Fastify | 4+ |
| ORM | Prisma | 5+ |
| База данных | PostgreSQL | 15+ |
| Widget | React | 18+ |
| Язык | TypeScript | 5.3+ |
| Сборка widget | Vite | 5+ |
| Стили widget | TailwindCSS | 3.4+ |
| Аутентификация | JWT (jsonwebtoken) | — |
| Валидация | JSON Schema (Fastify built-in) | — |
| Контейнеризация | Docker + docker-compose | — |

## Backend-зависимости

```json
{
  "dependencies": {
    "fastify": "^4.0.0",
    "@fastify/cors": "^9.0.0",
    "@fastify/rate-limit": "^9.0.0",
    "@fastify/static": "^7.0.0",
    "@prisma/client": "^5.0.0",
    "jsonwebtoken": "^9.0.0",
    "bcryptjs": "^2.4.0",
    "pino": "^8.0.0"
  },
  "devDependencies": {
    "prisma": "^5.0.0",
    "typescript": "^5.3.0",
    "tsx": "^4.0.0",
    "vitest": "^1.0.0"
  }
}
```

## Widget-зависимости

```json
{
  "dependencies": {
    "react": "^18.0.0",
    "react-dom": "^18.0.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.0.0",
    "tailwindcss": "^3.4.0",
    "vite": "^5.0.0"
  }
}
```

## Ограничения стека

| Ограничение | Причина |
|-------------|---------|
| Нет Express — только Fastify | Встроенная валидация, скорость, TypeScript |
| Нет Sequelize/TypeORM — только Prisma | Type-safe запросы, миграции, генерация клиента |
| Нет Redux/Zustand в widget | Виджет слишком маленький для state manager |
| Нет дополнительных CSS-библиотек | TailwindCSS покрывает все нужды |
| Нет SSR | Widget рендерится на клиенте |
| Нет GraphQL | REST проще для данного use case |
| Нет WebSocket-библиотек | Polling или SSE для realtime (MVP) |

## Скрипты

```bash
npm run dev          # запуск dev-сервера (backend + widget HMR)
npm run build        # сборка backend + widget
npm run start        # запуск production-сервера
npm run migrate      # запуск Prisma миграций
npm run seed         # наполнение тестовыми данными
npm run lint         # линтинг TypeScript
npm run test         # запуск тестов (vitest)
```
