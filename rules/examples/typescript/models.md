# Models

Data model interfaces representing database entities. All models live in `src/types/index.ts`.

## Comment

```typescript
export interface Comment {
  id: string;
  site_id: string;
  parent_id?: string | null;
  user_id: string;
  content: string;
  created_at: string;
  updated_at?: string;
  status: CommentStatus;
  user?: User;
  replies?: Comment[];
}
```

Key rules:
- `parent_id` is optional AND nullable — supports both threaded and flat comments.
- `user` is optional because it comes from a join and may not always be loaded.
- `replies` is optional — only populated when building a tree structure.
- `status` uses the `CommentStatus` union type (see [Enums & Unions](./enums-and-unions.md)).

## User

```typescript
export interface User {
  id: string;
  email: string;
  display_name?: string;
  avatar_url?: string;
  created_at: string;
}
```

Key rules:
- `display_name` and `avatar_url` are optional — not every user fills them in.
- `id` maps to `auth.users.id` in Supabase.
- Do not add sensitive fields (password hashes, tokens) to this interface — they never leave the server.

## Site

```typescript
export interface Site {
  id: string;
  name: string;
  domain: string;
  settings: SiteSettings;
  created_at: string;
}
```

Key rules:
- `settings` is a structured object, not a raw `Record` or `any`. Always use the `SiteSettings` interface.
- `domain` is unique per site.

## Relationships

```
Site  1 ──── * Comment
User  1 ──── * Comment
Comment 1 ──── * Comment  (parent_id → self-reference)
```

## Model Design Rules

- Every model interface must mirror its database table columns exactly (same names, snake_case).
- Optional database columns → optional interface fields (`?`).
- Joined/computed fields (e.g., `user`, `replies`) are always optional.
- Timestamps are `string` (ISO 8601 from Supabase), not `Date`.
- Never use `any` in model definitions.
