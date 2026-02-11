# Migration Examples

## Table creation

```sql
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  site_id UUID NOT NULL REFERENCES sites(id) ON DELETE CASCADE,
  parent_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (length(content) > 0 AND length(content) <= 1000),
  status TEXT NOT NULL DEFAULT 'approved'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

Key patterns:
- `IF NOT EXISTS` for idempotent migrations.
- UUID primary keys with `uuid_generate_v4()`.
- Foreign keys with explicit `ON DELETE CASCADE`.
- `CHECK` constraints for data validation at the DB level.
- `TIMESTAMP WITH TIME ZONE` for all timestamps (never use `TIMESTAMP` without timezone).

## JSONB column with default

```sql
settings JSONB DEFAULT '{
  "theme": "light",
  "allow_anonymous": false,
  "moderation_mode": "auto",
  "max_comment_length": 1000
}'::jsonb
```

## Rules

| Rule | Example |
|------|---------|
| File naming | `001_initial_schema.sql`, `002_add_reactions.sql` |
| Table names | snake_case, plural: `comments`, `users`, `sites` |
| Column names | snake_case: `site_id`, `created_at`, `display_name` |
| Idempotent DDL | `CREATE TABLE IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION` |
| FK cascades | Always specify `ON DELETE` behavior explicitly |
| Constraints inline | `CHECK`, `NOT NULL`, `DEFAULT` — on the column definition |
| Extensions first | `CREATE EXTENSION IF NOT EXISTS "uuid-ossp"` at top of migration |
| No destructive ops | Never `DROP TABLE` or `DROP COLUMN` without a dedicated migration |
