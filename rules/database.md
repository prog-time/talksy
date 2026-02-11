# Database

## Core Entities

The database has three tables: `sites`, `users`, `comments`.

### sites
| Column     | Type          | Constraints                     |
|------------|---------------|---------------------------------|
| id         | UUID          | PK, auto-generated              |
| name       | TEXT          | NOT NULL                        |
| domain     | TEXT          | NOT NULL, UNIQUE                |
| settings   | JSONB         | default settings object         |
| created_at | TIMESTAMPTZ   | DEFAULT NOW()                   |

### users (extends auth.users)
| Column       | Type        | Constraints                          |
|--------------|-------------|--------------------------------------|
| id           | UUID        | PK, FK → auth.users(id) ON DELETE CASCADE |
| email        | TEXT        | NOT NULL                             |
| display_name | TEXT        | nullable                             |
| avatar_url   | TEXT        | nullable                             |
| created_at   | TIMESTAMPTZ | DEFAULT NOW()                        |

### comments
| Column     | Type        | Constraints                                        |
|------------|-------------|----------------------------------------------------|
| id         | UUID        | PK, auto-generated                                 |
| site_id    | UUID        | NOT NULL, FK → sites(id) ON DELETE CASCADE         |
| parent_id  | UUID        | nullable, FK → comments(id) ON DELETE CASCADE      |
| user_id    | UUID        | NOT NULL, FK → users(id) ON DELETE CASCADE         |
| content    | TEXT        | NOT NULL, CHECK length 1–1000                      |
| status     | TEXT        | NOT NULL, DEFAULT 'approved', CHECK IN (pending, approved, rejected) |
| created_at | TIMESTAMPTZ | DEFAULT NOW()                                      |
| updated_at | TIMESTAMPTZ | DEFAULT NOW(), auto-updated via trigger            |

## Required Indexes

- `idx_comments_site_id` on `comments(site_id)`
- `idx_comments_parent_id` on `comments(parent_id)`
- `idx_comments_user_id` on `comments(user_id)`
- `idx_comments_created_at` on `comments(created_at DESC)`

## RLS Policies

All tables must have RLS enabled. Policy summary:

| Table    | SELECT        | INSERT                          | UPDATE                | DELETE                |
|----------|---------------|---------------------------------|-----------------------|-----------------------|
| sites    | everyone      | —                               | —                     | —                     |
| users    | own data only | auto (trigger on auth.users)    | own data only         | —                     |
| comments | everyone      | authenticated, own user_id only | own comments only     | own comments only     |

## Trigger Rules

- `updated_at` on `comments` must auto-update on every UPDATE via a `BEFORE UPDATE` trigger.
- A new record in `public.users` must be auto-created when a new `auth.users` row is inserted (via `AFTER INSERT` trigger with `SECURITY DEFINER`).

## Migration Conventions

- Migration files live in `migrations/`.
- File naming: `NNN_description.sql` (e.g., `001_initial_schema.sql`).
- Each migration must be idempotent where possible (`CREATE TABLE IF NOT EXISTS`, `CREATE OR REPLACE FUNCTION`).
- Never drop tables or columns without an explicit migration step.
