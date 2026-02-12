# Hook Examples

## Widget App с загрузкой данных

В новой архитектуре виджет не имеет отдельного `hooks/` слоя. Загрузка данных происходит в App через `api/client.ts`:

```typescript
import React, { useState, useEffect, useCallback } from 'react';

import { api } from './api/client';
import { CommentList } from './components/CommentList';
import { CommentForm } from './components/CommentForm';

import type { Comment } from './types';

export const App: React.FC = () => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);

  const siteId = window.__COMMENTS_SITE_ID__ || '';

  // Load comments on mount
  useEffect(() => {
    const load = async () => {
      try {
        const data = await api.getComments(siteId);
        setComments(data);
        setError(null);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [siteId]);

  // Stable callback for adding comments
  const handleAddComment = useCallback(async (body: string) => {
    if (!token) throw new Error('Not authenticated');
    const comment = await api.postComment(body, siteId, token);
    setComments((prev) => [...prev, comment]);
  }, [siteId, token]);

  return (
    <div className="cw-font-sans cw-max-w-2xl">
      <CommentList comments={comments} loading={loading} />
      {error && <div className="cw-text-red-500 cw-mt-2">{error}</div>}
      {token && <CommentForm onSubmit={handleAddComment} />}
    </div>
  );
};
```

## Паттерны

### useState с типизацией

```typescript
const [comments, setComments] = useState<Comment[]>([]);
const [user, setUser] = useState<User | null>(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);
```

### useCallback для стабильных ссылок

```typescript
const handleAddComment = useCallback(async (body: string) => {
  const comment = await api.postComment(body, siteId, token);
  setComments((prev) => [...prev, comment]);
}, [siteId, token]);
```

### useEffect с cleanup (если нужен polling)

```typescript
useEffect(() => {
  const interval = setInterval(async () => {
    const data = await api.getComments(siteId);
    setComments(data);
  }, 30000);

  return () => clearInterval(interval);
}, [siteId]);
```

### Error handling

```typescript
try {
  await api.postComment(body, siteId, token);
} catch (err: unknown) {
  const message = err instanceof Error ? err.message : 'Unknown error';
  setError(message);
}
```

## Rules

| Rule | Correct | Wrong |
|------|---------|-------|
| State typing | `useState<User \| null>(null)` | `useState(null)` |
| Callback stability | `useCallback(fn, [deps])` | inline `async () => ...` |
| Error typing | `catch (err: unknown)` | `catch (err: any)` |
| Loading init | `useState(true)` | `useState(false)` then set true |
| API access | через `api/client.ts` | direct fetch() in component |
| Data updates | functional setter `setComments(prev => [...prev, new])` | `setComments([...comments, new])` |
