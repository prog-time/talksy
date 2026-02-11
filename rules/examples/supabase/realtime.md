# Realtime Examples

## Subscribing to table changes

```typescript
const channel = supabase
  .channel('comments')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'comments',
      filter: `site_id=eq.${siteId}`,
    },
    async (payload) => {
      // Realtime payload has raw row data but no joins.
      // Re-fetch the full comment with user data.
      const { data } = await supabase
        .from('comments')
        .select('*, user:users(id, email, display_name, avatar_url)')
        .eq('id', payload.new.id)
        .single();

      if (data) {
        callback(data);
      }
    }
  )
  .subscribe();
```

## Cleanup pattern (in a React hook)

```typescript
useEffect(() => {
  const channel = api.subscribeComments(siteId, (newComment) => {
    setComments((prev) => [...prev, newComment]);
  });

  return () => {
    supabase.removeChannel(channel);
  };
}, [siteId]);
```

## Rules

- **Always clean up.** Every `subscribe()` must have a corresponding `removeChannel()` in the `useEffect` cleanup.
- **Re-fetch after realtime event.** Realtime payloads do not include joined data. Always query the full row after receiving an event.
- **Filter on the server.** Use the `filter` option in the subscription to reduce traffic — don't filter in the callback.
- **Specific events.** Subscribe to `INSERT` only (or `UPDATE`, `DELETE` as needed). Never subscribe to `*` unless all event types are handled.
- **Channel naming.** Use a descriptive channel name (e.g., `'comments'`). Avoid generic names like `'channel1'`.
- **State updates.** Use the functional form of `setState`: `setComments((prev) => [...prev, newComment])` — not `setComments([...comments, newComment])`.
