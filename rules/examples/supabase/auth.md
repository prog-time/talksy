# Auth Examples

## Magic Link sign-in

```typescript
const { error } = await supabase.auth.signInWithOtp({
  email,
  options: {
    emailRedirectTo: window.location.href,
  },
});

if (error) throw error;
```

Key patterns:
- `emailRedirectTo` uses the current page URL so the user returns to where they started.
- Always check and throw `error`.

## Sign out

```typescript
const { error } = await supabase.auth.signOut();
if (error) throw error;
```

## Getting the current session

```typescript
const { data: { session } } = await supabase.auth.getSession();
const user = session?.user ?? null;
```

## Listening to auth state changes

```typescript
const {
  data: { subscription },
} = supabase.auth.onAuthStateChange((_event, session) => {
  setUser(session?.user ?? null);
});

// Cleanup
subscription.unsubscribe();
```

## OAuth sign-in (GitHub)

```typescript
const { error } = await supabase.auth.signInWithOAuth({
  provider: 'github',
  options: {
    redirectTo: window.location.href,
  },
});

if (error) throw error;
```

## Rules

- **Magic Link is the primary method.** OAuth is optional and must not be a hard dependency.
- **Always clean up auth listeners.** `onAuthStateChange` returns a subscription that must be unsubscribed on unmount.
- **Use `getSession()` for initial state**, then `onAuthStateChange` for updates. Do not call `getUser()` repeatedly — it makes a network request each time.
- **Nullish coalescing for user.** Always use `session?.user ?? null`, not `session?.user || null` (though functionally equivalent here, `??` is semantically correct for nullish checks).
- **Redirect URLs.** Always set `emailRedirectTo` / `redirectTo` to bring the user back to the current page.
- **Never store tokens manually.** Supabase handles token storage via `persistSession: true`.
