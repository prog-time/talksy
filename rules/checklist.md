# Checklist

## Pre-release

- [ ] Все зависимости зафиксированы в `package.json`
- [ ] TypeScript: `strict: true`, нет `any`, нет `@ts-ignore`
- [ ] Prisma schema валидна: `npx prisma validate`
- [ ] Миграции применяются чисто: `npx prisma migrate deploy`
- [ ] `.env.example` содержит все переменные с описанием
- [ ] `.env` в `.gitignore`
- [ ] JWT_SECRET минимум 32 символа
- [ ] Rate limiting настроен на auth endpoints
- [ ] CORS настроен с whitelist доменов
- [ ] Widget собирается в один файл < 100KB gzipped
- [ ] `widget-loader.js` работает с атрибутом `data-site`
- [ ] Docker: `docker-compose up` запускает всё с нуля
- [ ] Dockerfile использует multi-stage build
- [ ] Health endpoint `/health` отвечает 200
- [ ] README с инструкциями установки и запуска
- [ ] Seed скрипт создаёт тестовые данные
- [ ] `create-site` скрипт работает из CLI

## Security Checklist

- [ ] Пароли хешируются bcrypt (salt rounds >= 12)
- [ ] JWT secret не в коде
- [ ] Нет `dangerouslySetInnerHTML`
- [ ] Prisma — нет raw SQL с интерполяцией строк
- [ ] JSON Schema с `additionalProperties: false`
- [ ] Проверка владельца ресурса при UPDATE/DELETE
- [ ] ADMIN-only routes защищены middleware

## Roadmap

### MVP v1

- [ ] Backend: Fastify + Prisma
- [ ] Auth: JWT (email + password)
- [ ] CRUD комментариев
- [ ] Вложенные треды
- [ ] Widget (React)
- [ ] Widget-loader скрипт
- [ ] Docker deployment
- [ ] CLI: init, migrate, create-site

### MVP v2

- [ ] Admin панель (управление сайтами, модерация)
- [ ] OAuth (GitHub, Google)
- [ ] Realtime (SSE или WebSocket)
- [ ] Модерация комментариев (автомод + ручная)
- [ ] Webhook notifications
- [ ] Markdown в комментариях
- [ ] Реакции (лайки)

### Future

- [ ] `npx comments-app init` — полный CLI setup
- [ ] Plugin system
- [ ] Analytics dashboard
- [ ] Email уведомления
- [ ] Импорт из Disqus
- [ ] i18n
- [ ] S3 для аватарок
