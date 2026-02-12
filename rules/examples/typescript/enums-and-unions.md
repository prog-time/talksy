# Enums & Unions

## Union types вместо enum

Проект использует string literal unions, не TypeScript `enum`. Причина: меньший бандл, лучшее tree-shaking, проще сериализация.

```typescript
// Correct — string literal union
export type CommentStatus = 'VISIBLE' | 'HIDDEN' | 'DELETED';
export type Role = 'USER' | 'ADMIN';
export type Theme = 'light' | 'dark';
export type ModerationMode = 'auto' | 'manual';

// Wrong — TypeScript enum (генерирует runtime код)
export enum CommentStatus {
  VISIBLE = 'VISIBLE',
  HIDDEN = 'HIDDEN',
  DELETED = 'DELETED',
}
```

## Использование в интерфейсах

```typescript
export interface Comment {
  status: CommentStatus;
}

export interface User {
  role: Role;
}

export interface SiteSettings {
  theme: Theme;
  moderationMode: ModerationMode;
}
```

Правило: если union используется больше чем в одном месте — выносить в именованный `type`.

## Constants из unions

Для runtime-валидации, dropdown-списков и т.д.:

```typescript
export const COMMENT_STATUSES: CommentStatus[] = ['VISIBLE', 'HIDDEN', 'DELETED'];
export const ROLES: Role[] = ['USER', 'ADMIN'];
export const THEMES: Theme[] = ['light', 'dark'];
```

- UPPER_SNAKE_CASE, множественное число.
- Типизация через union type — ошибка компиляции при несовпадении.

## Type guards

```typescript
export const isCommentStatus = (value: string): value is CommentStatus => {
  return COMMENT_STATUSES.includes(value as CommentStatus);
};

export const isRole = (value: string): value is Role => {
  return ROLES.includes(value as Role);
};
```

Type guards используются на границах системы (парсинг API-запросов, чтение config) — не внутри доверенного кода.

## Prisma enums vs TypeScript unions

Prisma генерирует собственные enum типы. На уровне сервиса они совместимы:

```typescript
import type { CommentStatus as PrismaCommentStatus } from '@prisma/client';

// Prisma enum и наш union type совпадают по значениям
// 'VISIBLE' | 'HIDDEN' | 'DELETED' ≡ PrismaCommentStatus
```

Правило: в типах виджета и shared типах используем свои union types. В сервисах можно использовать Prisma-генерированные типы напрямую.
