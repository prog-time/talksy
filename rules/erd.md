# Database ERD

## Entity Relationship Diagram

```mermaid
erDiagram
    auth_users {
        UUID id PK
        TEXT email
        JSONB raw_user_meta_data
        TIMESTAMPTZ created_at
    }

    sites {
        UUID id PK
        TEXT name "NOT NULL"
        TEXT domain "NOT NULL, UNIQUE"
        JSONB settings "default settings object"
        TIMESTAMPTZ created_at "DEFAULT NOW()"
    }

    users {
        UUID id PK, FK "→ auth.users(id) ON DELETE CASCADE"
        TEXT email "NOT NULL"
        TEXT display_name "nullable"
        TEXT avatar_url "nullable"
        TIMESTAMPTZ created_at "DEFAULT NOW()"
    }

    comments {
        UUID id PK
        UUID site_id FK "NOT NULL → sites(id) ON DELETE CASCADE"
        UUID parent_id FK "nullable → comments(id) ON DELETE CASCADE"
        UUID user_id FK "NOT NULL → users(id) ON DELETE CASCADE"
        TEXT content "NOT NULL, CHECK length 1-1000"
        TEXT status "NOT NULL, DEFAULT approved, CHECK IN (pending, approved, rejected)"
        TIMESTAMPTZ created_at "DEFAULT NOW()"
        TIMESTAMPTZ updated_at "DEFAULT NOW(), auto-updated via trigger"
    }

    auth_users ||--|| users : "trigger: on_auth_user_created"
    sites ||--o{ comments : "site_id"
    users ||--o{ comments : "user_id"
    comments ||--o{ comments : "parent_id (self-ref)"
```

## Relationships

| Relationship | Type | FK Column | ON DELETE |
|---|---|---|---|
| `auth.users` → `users` | one-to-one | `users.id` | CASCADE |
| `sites` → `comments` | one-to-many | `comments.site_id` | CASCADE |
| `users` → `comments` | one-to-many | `comments.user_id` | CASCADE |
| `comments` → `comments` | one-to-many (self) | `comments.parent_id` | CASCADE |

## Cardinality Legend

```
||--||   one-to-one     (auth_users ↔ users)
||--o{   one-to-many    (sites ↔ comments, users ↔ comments)
```

## Indexes

```mermaid
graph LR
    subgraph comments indexes
        A[idx_comments_site_id] --> B["comments(site_id)"]
        C[idx_comments_parent_id] --> D["comments(parent_id)"]
        E[idx_comments_user_id] --> F["comments(user_id)"]
        G[idx_comments_created_at] --> H["comments(created_at DESC)"]
    end
```

## Triggers

```mermaid
flowchart LR
    subgraph Auto-create user profile
        A1[INSERT into auth.users] -->|AFTER INSERT| B1[handle_new_user]
        B1 -->|INSERT| C1[public.users]
    end

    subgraph Auto-update timestamp
        A2[UPDATE comments] -->|BEFORE UPDATE| B2[update_updated_at_column]
        B2 -->|SET updated_at = NOW| C2[comments row]
    end
```

## RLS Access Matrix

```mermaid
block-beta
    columns 5

    block:header:5
        H1["Table"] H2["SELECT"] H3["INSERT"] H4["UPDATE"] H5["DELETE"]
    end

    block:sites_row:5
        S1["sites"] S2["everyone"] S3["—"] S4["—"] S5["—"]
    end

    block:users_row:5
        U1["users"] U2["own only"] U3["auto (trigger)"] U4["own only"] U5["—"]
    end

    block:comments_row:5
        C1["comments"] C2["everyone"] C3["auth + own uid"] C4["author only"] C5["author only"]
    end
```
