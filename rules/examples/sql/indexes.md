# Index Examples

## Standard B-tree indexes

```sql
CREATE INDEX idx_comments_site_id ON comments(site_id);
CREATE INDEX idx_comments_parent_id ON comments(parent_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_comments_created_at ON comments(created_at DESC);
```

## When to add an index

| Scenario | Index type | Example |
|----------|-----------|---------|
| Foreign key column | B-tree | `idx_comments_site_id` |
| Frequent ORDER BY | B-tree with direction | `idx_comments_created_at DESC` |
| Frequent WHERE filter | B-tree | `idx_comments_user_id` |
| Text search (future) | GIN | `idx_comments_content_search` |
| JSONB field access (future) | GIN | `idx_sites_settings` |

## Rules

| Rule | Detail |
|------|--------|
| Naming | `idx_{table}_{column}` — always prefixed with `idx_` |
| FK columns | Every foreign key column must have an index |
| Sort direction | Match the most common `ORDER BY` direction (`DESC` for `created_at`) |
| Composite indexes | Column order matters — put the most selective column first |
| Don't over-index | Only index columns used in WHERE, JOIN, or ORDER BY clauses |
| No indexes on small tables | Tables like `sites` (few rows) don't benefit from indexes |
