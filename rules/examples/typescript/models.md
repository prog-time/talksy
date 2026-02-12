# Models

## Shared types (используются и на сервере, и в виджете)

### Comment

```typescript
export interface Comment {
  id: string;
  body: string;
  siteId: string;
  userId: string;
  parentId?: string | null;
  status: CommentStatus;
  createdAt: string;
  updatedAt: string;
  user?: UserPublic;
  replies?: Comment[];
}
```

### UserPublic (для клиента)

```typescript
export interface UserPublic {
  id: string;
  displayName: string;
  avatarUrl?: string;
}
```

### Site

```typescript
export interface Site {
  id: string;
  slug: string;
  name: string;
  domain: string;
  settings: SiteSettings;
  createdAt: string;
  updatedAt: string;
}
```

## Server-only types

### User (полная модель, только на сервере)

```typescript
export interface User {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  avatarUrl?: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}
```

### DTOs (Data Transfer Objects)

```typescript
export interface CreateCommentDto {
  body: string;
  siteId: string;
  parentId?: string;
}

export interface UpdateCommentDto {
  body?: string;
}

export interface CreateCommentInput extends CreateCommentDto {
  userId: string;
}

export interface RegisterDto {
  email: string;
  password: string;
  displayName: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface GetCommentsQuery {
  siteId: string;
  page?: number;
  limit?: number;
}
```

### JWT Payload

```typescript
export interface JwtPayload {
  userId: string;
  email: string;
  role: Role;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}
```

## Relationships

```
Site  1 ──── * Comment
User  1 ──── * Comment
Comment 1 ──── * Comment  (parentId → self-reference)
```

## Rules

| Rule | Description |
|------|-------------|
| camelCase fields | Prisma модели маппятся в camelCase |
| UserPublic vs User | Клиент видит только public поля (без passwordHash) |
| DTOs для входных данных | Отдельные интерфейсы для create/update |
| Input extends Dto | `CreateCommentInput` добавляет `userId` (из JWT) |
| Optional = nullable | `parentId?: string \| null` для nullable FK |
| Timestamps as string | ISO 8601 строки, не Date объекты |
| Никогда `any` | `unknown` + type narrowing |
