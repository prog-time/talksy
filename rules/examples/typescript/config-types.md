# Config Types

## SiteSettings

Хранится как JSONB в таблице `sites`:

```typescript
export interface SiteSettings {
  theme: Theme;
  allowAnonymous: boolean;
  moderationMode: ModerationMode;
  maxCommentLength: number;
}
```

## Server Env Config

```typescript
export interface Env {
  DATABASE_URL: string;
  JWT_SECRET: string;
  PORT: number;
  NODE_ENV: 'development' | 'production';
  CORS_ORIGINS: string[];
}
```

## Widget Config (globals)

```typescript
// Устанавливается через widget-loader.js
declare global {
  interface Window {
    __COMMENTS_API_URL__: string;
    __COMMENTS_SITE_ID__: string;
  }
}
```

## API Response Types

```typescript
export interface ApiResponse<T> {
  data: T;
}

export interface ApiErrorResponse {
  error: {
    message: string;
    code?: string;
  };
}

export interface ApiListResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
  };
}
```

## Разделение internal vs external типов

```typescript
// Shared — используются и на сервере, и в виджете
export interface Comment { /* ... */ }
export interface UserPublic { /* ... */ }

// Server-only — не экспортируются в виджет
interface User { /* passwordHash и другие секретные поля */ }
interface CreateCommentInput { /* с userId из JWT */ }

// Widget-only — не используются на сервере
interface CommentWithOptimistic extends Comment {
  isOptimistic: boolean;
  localId: string;
}
```

## Rules

| Rule | Description |
|------|-------------|
| Все поля required в SiteSettings | БД даёт дефолты, клиент всегда получает полный объект |
| Theme как union type | Не строка, а `'light' \| 'dark'` |
| ApiResponse generic | Стандартная обёртка для всех ответов |
| Window globals типизированы | `declare global { interface Window { ... } }` |
| Server types не экспортируются в виджет | `User` (полная модель) — только на сервере |
