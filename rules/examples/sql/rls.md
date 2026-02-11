# RLS Policy Examples

## Enable RLS on a table

```sql
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
```

RLS must be enabled on **every** table. Without it, the anon key has full access.

## Public read access

```sql
CREATE POLICY "Comments are viewable by everyone"
  ON comments FOR SELECT
  USING (true);
```

Use when: any visitor (authenticated or not) can read the data.

## Authenticated insert (own data only)

```sql
CREATE POLICY "Authenticated users can insert comments"
  ON comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);
```

Use when: users can only create records where `user_id` matches their own auth ID.

## Owner-only update/delete

```sql
CREATE POLICY "Users can update their own comments"
  ON comments FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own comments"
  ON comments FOR DELETE
  USING (auth.uid() = user_id);
```

Use when: only the author can modify or remove their records.

## Self-access only (users table)

```sql
CREATE POLICY "Users can view their own data"
  ON public.users FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own data"
  ON public.users FOR UPDATE
  USING (auth.uid() = id);
```

## Rules

| Rule | Detail |
|------|--------|
| Enable on every table | `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` |
| Policy naming | Descriptive English sentence: `"Comments are viewable by everyone"` |
| SELECT → `USING` | Filters which rows are visible |
| INSERT → `WITH CHECK` | Validates which rows can be created |
| UPDATE/DELETE → `USING` | Filters which rows can be modified |
| Prefer `auth.uid()` | Standard Supabase function for the current user's ID |
| No `PERMISSIVE` on write | Default is `PERMISSIVE`; avoid combining multiple permissive write policies |
| Test policies | Always test as anon, authenticated, and wrong-user roles |
