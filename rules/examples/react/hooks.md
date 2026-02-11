# Hook Examples

## Basic hook structure (useAuth)

```typescript
import { useState, useEffect } from 'react';

import { supabase } from '../services/db';

import type { User } from '@supabase/supabase-js';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Initial session check
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Subscribe to auth changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    // Cleanup on unmount
    return () => subscription.unsubscribe();
  }, []);

  return { user, loading };
};
```

Key patterns:
- State initialized with explicit types: `useState<User | null>(null)`.
- `useEffect` with cleanup — subscription removed on unmount.
- Returns an object `{ user, loading }`, not a tuple.
- `loading` starts as `true`, becomes `false` after first fetch.

## Data-fetching hook with CRUD (useComments)

```typescript
import { useState, useEffect, useCallback } from 'react';

import { api } from '../services/api';

import type { Comment } from '../types';

export const useComments = (siteId: string) => {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch — wrapped in useCallback to stabilize reference
  const loadComments = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.getComments(siteId);
      setComments(data);
      setError(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load comments');
    } finally {
      setLoading(false);
    }
  }, [siteId]);

  // Mutation — also wrapped in useCallback
  const addComment = useCallback(
    async (content: string, userId: string, parentId?: string) => {
      const newComment = await api.postComment(siteId, content, userId, parentId);
      return newComment;
    },
    [siteId]
  );

  // Subscribe to realtime on mount, cleanup on unmount
  useEffect(() => {
    loadComments();

    const channel = api.subscribeComments(siteId, (newComment) => {
      setComments((prev) => [...prev, newComment]);
    });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [siteId, loadComments]);

  return { comments, loading, error, addComment, reload: loadComments };
};
```

Key patterns:
- Three state fields: `data`, `loading`, `error`.
- `useCallback` for all returned functions — prevents child re-renders.
- Realtime subscription with cleanup in `useEffect`.
- Error caught as `unknown`, narrowed with `instanceof`.
- `reload` exposed so consumers can manually refetch.

## Rules summary

| Rule | Correct | Wrong |
|------|---------|-------|
| Return type | `{ user, loading }` object | `[user, loading]` tuple |
| State typing | `useState<User \| null>(null)` | `useState(null)` |
| Callback stability | `useCallback(fn, [deps])` | inline `async () => ...` |
| Error typing | `catch (err: unknown)` | `catch (err: any)` |
| Loading init | `useState(true)` for data hooks | `useState(false)` |
| Cleanup | `return () => unsubscribe()` | no cleanup |
| API access | through `services/` layer | direct Supabase calls |
