# Trigger & Function Examples

## Auto-update `updated_at` on row change

```sql
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_comments_updated_at
  BEFORE UPDATE ON comments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
```

Key patterns:
- `CREATE OR REPLACE` for idempotent function creation.
- `BEFORE UPDATE` — modifies the row before it's written.
- `FOR EACH ROW` — fires once per updated row, not per statement.
- The function is generic — it can be reused on any table with an `updated_at` column.

## Auto-create user profile on sign-up

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'display_name',
      split_part(NEW.email, '@', 1)
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
```

Key patterns:
- `SECURITY DEFINER` — the function runs with the owner's privileges, bypassing RLS. Required because `auth.users` triggers run outside the normal user context.
- `COALESCE` — fallback chain for display name: metadata → email prefix.
- `AFTER INSERT` — the auth.users row is already committed when this fires.

## Rules

| Rule | Detail |
|------|--------|
| Function naming | snake_case, verb-based: `update_updated_at_column`, `handle_new_user` |
| Trigger naming | Descriptive: `update_comments_updated_at`, `on_auth_user_created` |
| Idempotent | Always use `CREATE OR REPLACE FUNCTION` |
| Language | `plpgsql` for all trigger functions |
| `SECURITY DEFINER` | Only when the function needs to bypass RLS (e.g., writing to `public.users` from an `auth.users` trigger) |
| Return value | `RETURN NEW` for INSERT/UPDATE triggers, `RETURN OLD` for DELETE triggers |
| Timing | `BEFORE` for modifying the row, `AFTER` for side effects (creating related rows) |
