# Query Examples

## SELECT with join

```typescript
const { data, error } = await supabase
  .from('comments')
  .select(`
    *,
    user:users(id, email, display_name, avatar_url)
  `)
  .eq('site_id', siteId)
  .eq('status', 'approved')
  .order('created_at', { ascending: true });

if (error) throw error;
return data || [];
```

Key patterns:
- Use template string for `select()` when joining related tables.
- The `user:users(...)` syntax aliases the `users` table as `user` in the result.
- Always check `error` and throw. Never silently ignore it.
- Fallback to empty array: `data || []`.

## INSERT with returning data

```typescript
const { data, error } = await supabase
  .from('comments')
  .insert({
    site_id: siteId,
    content: content.trim(),
    user_id: userId,
    parent_id: parentId || null,
    status: 'approved',
  })
  .select()
  .single();

if (error) throw error;
return data;
```

Key patterns:
- Chain `.select().single()` after `.insert()` to get the created row back.
- Trim user input before inserting.
- Normalize `parentId` — use `null` instead of `undefined` for database compatibility.

## Correct vs Wrong

```typescript
// Correct — always check error
const { data, error } = await supabase.from('comments').select('*');
if (error) throw error;

// Wrong — destructure only data, ignore error
const { data } = await supabase.from('comments').select('*');

// Correct — explicit columns in join
.select('*, user:users(id, email, display_name, avatar_url)')

// Wrong — select everything from joined table
.select('*, user:users(*)')

// Correct — null for empty FK
parent_id: parentId || null

// Wrong — undefined breaks Supabase
parent_id: parentId
```

## Rules

- Every Supabase query must be followed by an `if (error) throw error` check.
- Always specify explicit columns in joins — avoid `*` on related tables.
- Use `.single()` when expecting exactly one row (INSERT returning, get by ID).
- Use `.order()` explicitly — never rely on default ordering.
- Trim and sanitize user input before passing to `.insert()` or `.update()`.
