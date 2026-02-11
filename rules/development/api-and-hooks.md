# API & Hooks

## API Layer Rules (`src/services/`)

The API layer is the **only** place that directly calls Supabase. All database communication is encapsulated here.

### Required API Methods

| Method              | Purpose                                | Returns            |
|---------------------|----------------------------------------|--------------------|
| `getComments`       | Fetch approved comments for a site     | `Comment[]`        |
| `postComment`       | Insert a new comment                   | `Comment`          |
| `login`             | Send magic link email                  | `void`             |
| `logout`            | Sign out current user                  | `void`             |
| `getCurrentUser`    | Get the authenticated user             | `User \| null`     |
| `subscribeComments` | Subscribe to realtime INSERT events    | `RealtimeChannel`  |

### API Design Rules

- Export a single `api` object with all methods. Do not export individual functions.
- Every method that calls Supabase must check for `error` and throw if present.
- `getComments` must always filter by `status = 'approved'` and order by `created_at ASC`.
- `postComment` must trim `content` before inserting.
- `subscribeComments` must fetch the full comment (with user join) after receiving a realtime event, because realtime payloads do not include joined data.
- The Supabase client is initialized once in `db.ts` and imported everywhere else. Never create multiple client instances.

## Hook Rules (`src/hooks/`)

Hooks are the bridge between the API layer and React components.

### Required Hooks

| Hook            | Purpose                                      | Returns                                          |
|-----------------|----------------------------------------------|--------------------------------------------------|
| `useAuth`       | Track authentication state                   | `{ user, loading }`                              |
| `useComments`   | Load, add, and subscribe to comments         | `{ comments, loading, error, addComment, reload }`|

### Hook Design Rules

- Hooks must not import from `@supabase/supabase-js` directly — use the `services/` layer.
- `useAuth` must subscribe to `onAuthStateChange` and clean up on unmount.
- `useComments` must subscribe to realtime on mount and unsubscribe on unmount.
- Loading and error states must always be tracked. Never leave a hook without a `loading` flag.
- Use `useCallback` for functions returned from hooks to prevent unnecessary re-renders.
- Use `useEffect` cleanup to remove Supabase realtime channels.
