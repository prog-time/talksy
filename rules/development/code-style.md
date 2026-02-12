# Code Style & Notation

## Naming Conventions

| Entity | Convention | Example |
|--------|-----------|---------|
| Component (widget) | PascalCase | `CommentItem`, `CommentForm` |
| Component file | PascalCase.tsx | `CommentItem.tsx` |
| Controller | camelCase + `.controller.ts` | `comments.controller.ts` |
| Service | camelCase + `.service.ts` | `comments.service.ts` |
| Route | camelCase + `.ts` | `comments.ts`, `auth.ts` |
| Middleware | camelCase + `.ts` | `auth.middleware.ts` |
| Utility function | camelCase | `formatDate`, `verifyToken` |
| Utility file | camelCase.ts | `jwt.ts`, `logger.ts` |
| Interface | PascalCase | `Comment`, `User`, `CreateCommentDto` |
| Props interface | PascalCase + Props | `CommentFormProps` |
| DTO interface | PascalCase + Dto | `CreateCommentDto`, `LoginDto` |
| Constants | UPPER_SNAKE_CASE | `MAX_COMMENT_LENGTH`, `JWT_EXPIRY` |
| CSS class prefix (widget) | `cw-` | `cw-text-sm`, `cw-bg-white` |
| Env variables | UPPER_SNAKE_CASE | `DATABASE_URL`, `JWT_SECRET` |
| DB table (Prisma @@map) | snake_case, plural | `comments`, `users`, `sites` |
| DB column (Prisma @map) | snake_case | `site_id`, `created_at` |
| Prisma model field | camelCase | `siteId`, `createdAt` |
| DB index | `idx_` prefix | `idx_comments_site_id` |
| API endpoint | kebab-case | `/api/comments`, `/api/auth/login` |

## TypeScript Typing Rules

### Always type function arguments and return values

```typescript
// Correct
const formatDate = (dateString: string): string => {
  // ...
};

// Correct — controller method
const getComments = async (
  req: FastifyRequest<{ Querystring: GetCommentsQuery }>,
  reply: FastifyReply,
): Promise<void> => {
  // ...
};

// Wrong — implicit any, no return type
const formatDate = (dateString) => { /* ... */ };
```

### Use `interface` for object shapes, `type` for unions and intersections

```typescript
// Correct — interface for data models and DTOs
interface Comment {
  id: string;
  body: string;
  status: CommentStatus;
  user?: User;
}

interface CreateCommentDto {
  body: string;
  siteId: string;
  parentId?: string;
}

// Correct — type for union
type CommentStatus = 'VISIBLE' | 'HIDDEN' | 'DELETED';

// Correct — type for intersection
type CommentWithReplies = Comment & { replies: Comment[] };
```

### Use `import type` for type-only imports

```typescript
// Correct
import type { Comment, User } from '../types';
import type { FastifyRequest, FastifyReply } from 'fastify';

// Wrong — regular import for types
import { Comment, User } from '../types';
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

### Prefer optional properties over `| undefined`

```typescript
// Correct
interface User {
  displayName: string;
  avatarUrl?: string;
}

// Wrong
interface User {
  displayName: string;
  avatarUrl: string | undefined;
}
```

## Code Writing Rules

### Export patterns

```typescript
// Correct — named export for components
export const CommentList: React.FC<CommentListProps> = ({ comments, loading }) => {
  // ...
};

// Correct — named export for services
export const commentsService = {
  getAll: async (siteId: string): Promise<Comment[]> => { /* ... */ },
  create: async (dto: CreateCommentDto): Promise<Comment> => { /* ... */ },
};

// Correct — default export for route plugins
export default async function commentsRoutes(fastify: FastifyInstance) { /* ... */ }

// Wrong — default export for components
export default function CommentList() { /* ... */ }
```

### Async error handling

```typescript
// Correct — server service
const getComments = async (siteId: string): Promise<Comment[]> => {
  const comments = await prisma.comment.findMany({
    where: { siteId, status: 'VISIBLE' },
    include: { user: true },
    orderBy: { createdAt: 'asc' },
  });
  return comments;
};

// Correct — widget API client
const getComments = async (siteId: string): Promise<Comment[]> => {
  const res = await fetch(`${API_URL}/api/comments?siteId=${siteId}`);
  if (!res.ok) throw new Error(`Failed to fetch: ${res.status}`);
  return res.json();
};

// Wrong — silently ignore errors
const { data } = await fetch(url);
return data;
```

### Event handlers (widget)

```typescript
// Correct — typed event, async handler
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!body.trim()) return;
  // ...
};
```

### Conditional rendering (widget)

```typescript
// Correct — early return
if (!user) return null;

// Correct — ternary
{loading ? <Spinner /> : <CommentList comments={comments} />}

// Correct — &&
{user && <CommentForm onSubmit={handleSubmit} />}

// Wrong — nested ternaries
{loading ? <Spinner /> : error ? <Error /> : <List />}
```

## Comment & Documentation Rules

- Explain **why**, not **what**. The code shows what it does; comments should explain intent.
- JSDoc only on public API (widget entry, exported hooks).
- Do not add JSDoc to every function.
- Use `// TODO:` for planned improvements. Use `// FIXME:` for known bugs.

```typescript
// Correct — explains non-obvious reason
// Re-fetch the full comment with user data because Prisma doesn't return
// relations on create without an explicit include
const comment = await prisma.comment.findUnique({
  where: { id: created.id },
  include: { user: true },
});

// Wrong — states the obvious
// Get the user
const user = await prisma.user.findUnique({ where: { id } });
```

## Import Order

```typescript
// 1. Node.js built-ins (server)
import path from 'node:path';

// 2. External packages
import Fastify from 'fastify';
import { PrismaClient } from '@prisma/client';

// 3. Internal modules
import { commentsService } from '../services/comments.service';
import { authMiddleware } from '../middleware/auth.middleware';

// 4. Types
import type { FastifyInstance, FastifyRequest } from 'fastify';
import type { Comment } from '../types';
```

- Blank line between groups.
- No circular imports.
- No barrel exports in `components/`.
