# Configuration

## Environment Variables

| Variable | Purpose | Required |
|----------|---------|----------|
| `DATABASE_URL` | PostgreSQL connection string | yes |
| `JWT_SECRET` | Secret для подписи JWT (min 32 chars) | yes |
| `PORT` | Порт сервера | no (default: 3000) |
| `NODE_ENV` | `development` / `production` | no |
| `CORS_ORIGINS` | Разрешённые домены (через запятую) | no |

### Правила

- `.env` никогда не коммитить. Всегда в `.gitignore`.
- `.env.example` содержит все переменные с placeholder-значениями.
- Валидация env при старте сервера — fail fast при отсутствии обязательных переменных.
- Нет `VITE_` префикса — виджет не читает env напрямую (получает config через widget-loader).

### Валидация env

```typescript
// src/server/config/env.ts
interface Env {
  DATABASE_URL: string;
  JWT_SECRET: string;
  PORT: number;
  NODE_ENV: 'development' | 'production';
  CORS_ORIGINS: string[];
}

const parseEnv = (): Env => {
  const { DATABASE_URL, JWT_SECRET, PORT, NODE_ENV, CORS_ORIGINS } = process.env;

  if (!DATABASE_URL) throw new Error('DATABASE_URL is required');
  if (!JWT_SECRET || JWT_SECRET.length < 32) throw new Error('JWT_SECRET must be at least 32 chars');

  return {
    DATABASE_URL,
    JWT_SECRET,
    PORT: Number(PORT) || 3000,
    NODE_ENV: NODE_ENV === 'production' ? 'production' : 'development',
    CORS_ORIGINS: CORS_ORIGINS?.split(',').map(s => s.trim()) || [],
  };
};

export const env = parseEnv();
```

## Сборка

### Backend

- Компиляция TypeScript через `tsc` -> `dist/server/`.
- Запуск production: `node dist/server/index.js`.
- Запуск dev: `tsx watch src/server/index.ts`.

### Widget

- Сборка через Vite -> `dist/widget/widget.js` (один файл).
- `react` и `react-dom` **НЕ** external — бандлятся вместе (widget standalone).
- TailwindCSS с `cw-` prefix для изоляции стилей.
- Target: < 100KB gzipped.

### Vite config (widget)

```typescript
// vite.config.widget.ts
export default defineConfig({
  build: {
    outDir: 'dist/widget',
    lib: {
      entry: 'src/widget/main.tsx',
      name: 'CommentsWidget',
      fileName: 'widget',
      formats: ['iife'],
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});
```

## Docker

### docker-compose.yml

```yaml
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://postgres:postgres@db:5432/comments
      JWT_SECRET: ${JWT_SECRET}
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:15
    environment:
      POSTGRES_DB: comments
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      timeout: 5s
      retries: 5

volumes:
  pgdata:
```

### Dockerfile

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./
COPY --from=builder /app/prisma ./prisma
EXPOSE 3000
CMD ["npm", "run", "start"]
```

## Widget-loader

```javascript
// public/widget-loader.js
(function() {
  const script = document.currentScript;
  const siteId = script.getAttribute('data-site');
  const apiUrl = script.src.replace('/widget-loader.js', '');

  const container = document.createElement('div');
  container.id = 'comments-widget';
  script.parentNode.insertBefore(container, script.nextSibling);

  const widgetScript = document.createElement('script');
  widgetScript.src = apiUrl + '/widget/widget.js';
  widgetScript.onload = function() {
    window.__COMMENTS_API_URL__ = apiUrl;
    window.__COMMENTS_SITE_ID__ = siteId;
  };
  document.head.appendChild(widgetScript);
})();
```

## Scripts

```bash
# scripts/create-site.ts — создание сайта через CLI
# scripts/seed.ts — наполнение тестовыми данными
# scripts/build-widget.ts — сборка виджета
```

Запуск: `npx tsx scripts/create-site.ts --slug blog --name "My Blog" --domain blog.example.com`
