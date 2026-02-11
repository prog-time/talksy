# Code Style & Notation

## Naming Conventions

| Entity               | Convention       | Example                              |
|----------------------|------------------|--------------------------------------|
| Component            | PascalCase       | `CommentItem`, `AuthButton`          |
| Component file       | PascalCase.tsx   | `CommentItem.tsx`, `AuthButton.tsx`   |
| Hook                 | camelCase, `use` prefix | `useAuth`, `useComments`       |
| Hook file            | camelCase.ts     | `useAuth.ts`, `useComments.ts`       |
| Utility function     | camelCase        | `formatDate`, `validateComment`      |
| Utility file         | camelCase.ts     | `formatDate.ts`, `validators.ts`     |
| Interface            | PascalCase       | `Comment`, `User`, `WidgetConfig`    |
| Props interface      | PascalCase + Props | `CommentFormProps`, `CommentItemProps` |
| Constants            | UPPER_SNAKE_CASE | `MAX_COMMENT_LENGTH`, `DEFAULT_THEME`|
| CSS class prefix     | `cw-`            | `cw-text-sm`, `cw-bg-white`         |
| Env variables        | VITE_ + UPPER_SNAKE_CASE | `VITE_SUPABASE_URL`         |
| DB table             | snake_case, plural | `comments`, `users`, `sites`       |
| DB column            | snake_case       | `site_id`, `created_at`, `display_name` |
| DB index             | `idx_` prefix    | `idx_comments_site_id`               |
| SQL function         | snake_case       | `update_updated_at_column`           |
| Migration file       | `NNN_description.sql` | `001_initial_schema.sql`        |

## TypeScript Typing Rules

### Always type function arguments and return values

```typescript
// Correct
const formatDate = (dateString: string): string => {
  // ...
};

// Wrong — implicit any, no return type
const formatDate = (dateString) => {
  // ...
};
```

### Use `interface` for object shapes, `type` for unions and intersects

```typescript
// Correct — interface for data models
interface Comment {
  id: string;
  content: string;
  status: 'pending' | 'approved' | 'rejected';
  user?: User;
}

// Correct — type for union
type CommentStatus = 'pending' | 'approved' | 'rejected';

// Correct — type for intersection
type CommentWithReplies = Comment & { replies: Comment[] };

// Wrong — using type for a plain object shape
type Comment = {
  id: string;
  content: string;
};
```

### Use explicit types for component props

```typescript
// Correct — dedicated props interface
interface CommentItemProps {
  comment: Comment;
}

export const CommentItem: React.FC<CommentItemProps> = ({ comment }) => {
  // ...
};

// Wrong — inline object type
export const CommentItem: React.FC<{ comment: any }> = ({ comment }) => {
  // ...
};
```

### Use `import type` for type-only imports

```typescript
// Correct
import type { Comment, User } from '../types';

// Wrong — regular import for types
import { Comment, User } from '../types';
```

### Prefer optional properties over `| undefined`

```typescript
// Correct
interface User {
  display_name?: string;
  avatar_url?: string;
}

// Wrong
interface User {
  display_name: string | undefined;
  avatar_url: string | undefined;
}
```

### Never use `any`. Use `unknown` if the type is truly unknown.

```typescript
// Correct
} catch (err: unknown) {
  const message = err instanceof Error ? err.message : 'Unknown error';
}

// Wrong
} catch (err: any) {
  console.log(err.message);
}
```

## Code Writing Rules

### Export patterns

```typescript
// Correct — named export for components
export const CommentList: React.FC<CommentListProps> = ({ comments, loading }) => {
  // ...
};

// Correct — named export for API object
export const api = {
  getComments: async (siteId: string): Promise<Comment[]> => { /* ... */ },
};

// Correct — default export only for the widget entry class
export default CommentsWidget;

// Wrong — default export for components
export default function CommentList() { /* ... */ }
```

### Hook return types

```typescript
// Correct — return an object with named fields
export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  // ...
  return { user, loading };
};

// Wrong — return a tuple for complex data
export const useAuth = () => {
  // ...
  return [user, loading]; // unclear what index 0 and 1 are
};
```

### Async error handling

```typescript
// Correct — check for Supabase errors, throw
const { data, error } = await supabase.from('comments').select('*');
if (error) throw error;
return data || [];

// Wrong — silently ignore errors
const { data } = await supabase.from('comments').select('*');
return data;
```

### Event handlers

```typescript
// Correct — typed event, async handler, prevent default
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!content.trim() || !user) return;
  // ...
};

// Wrong — untyped event
const handleSubmit = async (e) => {
  e.preventDefault();
  // ...
};
```

### Conditional rendering

```typescript
// Correct — early return for unauthorized
if (!user) return null;

// Correct — ternary for simple toggles
{loading ? <Spinner /> : <CommentList comments={comments} />}

// Correct — && for conditional blocks
{user && <CommentForm onSubmit={handleSubmit} />}

// Wrong — nested ternaries
{loading ? <Spinner /> : error ? <Error /> : comments.length === 0 ? <Empty /> : <List />}
```

### Fallback values

```typescript
// Correct — use || or ?? for display fallbacks
<span>{comment.user?.display_name || comment.user?.email || 'Anonymous'}</span>

// Correct — use ?? when 0 or '' are valid values
const maxLength = config.maxLength ?? 1000;
```

## Comment & Documentation Rules

### When to write comments

- Explain **why**, not **what**. The code shows what it does; comments should explain intent.
- Add comments for non-obvious business logic or workarounds.
- Do not add comments to self-explanatory code.

```typescript
// Correct — explains a non-obvious reason
// Realtime payloads don't include joined data, so we re-fetch the full comment
const { data } = await supabase.from('comments').select('*, user:users(*)').eq('id', payload.new.id).single();

// Wrong — states the obvious
// Get the user
const user = await api.getCurrentUser();
```

### JSDoc

- Do not add JSDoc to every function. Only add it to public API exports (`CommentsWidget` class, exported hooks).
- Keep JSDoc concise — one sentence for description, `@param` and `@returns` only when not obvious from types.

```typescript
// Correct — concise JSDoc on public API
/** Initialize the comments widget in a DOM container. */
init(containerId: string, config: WidgetConfig): void

// Wrong — JSDoc that duplicates the type signature
/**
 * @param {string} containerId - The ID of the container element
 * @param {WidgetConfig} config - The widget configuration object
 * @returns {void}
 */
init(containerId: string, config: WidgetConfig): void
```

### TODO comments

- Use `// TODO:` for planned improvements. Always include a brief description.
- Use `// FIXME:` for known bugs or broken code that needs attention.

```typescript
// TODO: add pagination for large comment threads
// FIXME: channel cleanup may leak if component remounts rapidly
```

## File Structure Rules

- Imports order: (1) React/external libs, (2) internal services/hooks, (3) types, (4) styles. Separate groups with a blank line.

```typescript
import React, { useState, useEffect } from 'react';
import { supabase } from '../services/db';

import type { User } from '@supabase/supabase-js';

import type { Comment } from '../types';
```

- No circular imports. The dependency graph is: `types` ← `services` ← `hooks` ← `components` ← `App` ← `index`.
- No barrel exports (`index.ts` re-exports) in `components/` or `hooks/`. Import directly from the file.
