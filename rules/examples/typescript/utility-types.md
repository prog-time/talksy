# Utility Types

## Common patterns

### Partial update

```typescript
type CommentUpdate = Partial<Pick<Comment, 'body' | 'status'>>;
// Result: { body?: string; status?: CommentStatus; }
```

### Pick для API responses

```typescript
type CommentPreview = Pick<Comment, 'id' | 'body' | 'createdAt'>;
```

### Omit для публичных типов

```typescript
type UserPublic = Omit<User, 'passwordHash' | 'email'>;
```

## Project-specific utility types

### API response wrapper

```typescript
type ApiResponse<T> = {
  data: T;
};

type ApiListResponse<T> = {
  data: T[];
  meta: { total: number; page: number; limit: number };
};

type ApiError = {
  error: { message: string; code?: string };
};
```

### Async function return type

```typescript
type AsyncReturn<T extends (...args: unknown[]) => Promise<unknown>> = Awaited<ReturnType<T>>;

// Usage: AsyncReturn<typeof commentsService.getAll>
```

### Props with children

```typescript
type PropsWithChildren<P = Record<string, never>> = P & { children: React.ReactNode };
```

### Fastify request helpers

```typescript
type RequestWithBody<T> = FastifyRequest<{ Body: T }>;
type RequestWithParams<T> = FastifyRequest<{ Params: T }>;
type RequestWithQuery<T> = FastifyRequest<{ Querystring: T }>;
```

## Rules

| Rule | Description |
|------|-------------|
| Prefer built-in types | `Partial`, `Pick`, `Omit`, `Required`, `Readonly` |
| Не создавать для одноразового использования | Inline вместо именованного типа |
| Constrained generics | `<T extends ...>`, не unconstrained `<T>` |
| Нет `any` в utility types | `unknown` когда тип неизвестен |
| Explicit return types | На экспортируемых функциях |

## Correct vs Wrong

```typescript
// Correct — constrained generic
const getProperty = <T, K extends keyof T>(obj: T, key: K): T[K] => {
  return obj[key];
};

// Wrong — unconstrained, allows invalid keys
const getProperty = <T>(obj: T, key: string): unknown => {
  return (obj as Record<string, unknown>)[key];
};
```

```typescript
// Correct — explicit return type on exported function
export const buildCommentTree = (comments: Comment[]): Comment[] => {
  // ...
};

// Wrong — relying on inference for exported function
export const buildCommentTree = (comments: Comment[]) => {
  // ...
};
```
