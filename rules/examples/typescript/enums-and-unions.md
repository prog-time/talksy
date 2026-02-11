# Enums & Unions

## Prefer union types over TypeScript enums

This project uses string literal unions, not `enum`. Reasons: smaller bundle, better tree-shaking, simpler serialization.

```typescript
// Correct — string literal union
export type CommentStatus = 'pending' | 'approved' | 'rejected';
export type Theme = 'light' | 'dark';
export type ModerationMode = 'auto' | 'manual';

// Wrong — TypeScript enum (generates runtime code)
export enum CommentStatus {
  Pending = 'pending',
  Approved = 'approved',
  Rejected = 'rejected',
}
```

## Using unions in interfaces

```typescript
export interface Comment {
  // Correct — reference the union type
  status: CommentStatus;
}

// Also acceptable — inline literal union for one-off use
export interface SiteSettings {
  moderation_mode: 'auto' | 'manual';
}
```

Rule: if a union is used in more than one place, extract it into a named `type`.

## Constants derived from unions

When you need a runtime array of all possible values (for validation, dropdowns, etc.):

```typescript
export const COMMENT_STATUSES: CommentStatus[] = ['pending', 'approved', 'rejected'];
export const THEMES: Theme[] = ['light', 'dark'];
```

Key rules:
- The constant name is UPPER_SNAKE_CASE, plural.
- The array is typed with the union type to catch mismatches at compile time.

## Type guards

```typescript
export const isCommentStatus = (value: string): value is CommentStatus => {
  return COMMENT_STATUSES.includes(value as CommentStatus);
};
```

Use type guards at system boundaries (parsing API responses, reading config) — not inside trusted internal code.
