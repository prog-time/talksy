# Utility Types

Generic helpers and mapped types used across the project.

## Common patterns

### Making all fields optional for partial updates

```typescript
// Use built-in Partial<T>
type CommentUpdate = Partial<Pick<Comment, 'content' | 'status'>>;

// Result: { content?: string; status?: CommentStatus; }
```

### Picking only specific fields for API responses

```typescript
type CommentPreview = Pick<Comment, 'id' | 'content' | 'created_at'>;
```

### Omitting internal fields for external API

```typescript
type PublicUser = Omit<User, 'created_at'>;
```

## Project-specific utility types

### Supabase response wrapper

```typescript
type DbResult<T> = {
  data: T | null;
  error: Error | null;
};
```

### Async function return type extraction

```typescript
type ApiReturn<T extends (...args: any[]) => Promise<any>> = Awaited<ReturnType<T>>;

// Usage: ApiReturn<typeof api.getComments> → Comment[]
```

### Props with children

```typescript
type PropsWithChildren<P = {}> = P & { children: React.ReactNode };
```

## Rules

- Prefer built-in utility types (`Partial`, `Pick`, `Omit`, `Required`, `Readonly`) over hand-written mapped types.
- Do not create utility types for one-time use. Inline them instead.
- Keep utility types in `src/types/index.ts` alongside models.
- Never use `any` in utility type definitions. Use `unknown` when the type is genuinely unknown.

## Correct vs Wrong

```typescript
// Correct — constrained generic
const getProperty = <T, K extends keyof T>(obj: T, key: K): T[K] => {
  return obj[key];
};

// Wrong — unconstrained, allows invalid keys
const getProperty = <T>(obj: T, key: string): any => {
  return (obj as any)[key];
};
```

```typescript
// Correct — explicit return type for complex functions
const buildCommentTree = (comments: Comment[]): Comment[] => {
  // ...
};

// Wrong — relying on inference for exported functions
export const buildCommentTree = (comments: Comment[]) => {
  // inference may be too broad or leak internal types
};
```
