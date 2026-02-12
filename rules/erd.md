# Entity Relationship Diagram

## ER-диаграмма

```mermaid
erDiagram
    sites ||--o{ comments : "has many"
    users ||--o{ comments : "has many"
    comments ||--o{ comments : "has replies"

    sites {
        uuid id PK
        varchar slug UK
        varchar name
        varchar domain
        jsonb settings
        timestamptz created_at
        timestamptz updated_at
    }

    users {
        uuid id PK
        varchar email UK
        varchar password_hash
        varchar display_name
        varchar avatar_url
        enum role
        timestamptz created_at
        timestamptz updated_at
    }

    comments {
        uuid id PK
        text body
        uuid site_id FK
        uuid user_id FK
        uuid parent_id FK
        enum status
        timestamptz created_at
        timestamptz updated_at
    }
```

## Связи

| Связь | Тип | Описание |
|-------|-----|----------|
| `sites` -> `comments` | 1:N | У сайта много комментариев |
| `users` -> `comments` | 1:N | У пользователя много комментариев |
| `comments` -> `comments` | 1:N (self) | Комментарий может иметь ответы (parent_id) |

## Каскады

| FK | onDelete |
|----|----------|
| `comments.site_id -> sites.id` | CASCADE — удаление сайта удаляет все комментарии |
| `comments.user_id -> users.id` | CASCADE — удаление пользователя удаляет его комментарии |
| `comments.parent_id -> comments.id` | CASCADE — удаление родителя удаляет ветку |

## Индексы

```mermaid
graph LR
    A[comments] --> B[idx_site_id]
    A --> C[idx_parent_id]
    A --> D[idx_user_id]
    A --> E[idx_created_at DESC]
```

## Матрица доступа (Server-side)

| Действие | Неаутентифицированный | USER | ADMIN |
|----------|-----------------------|------|-------|
| GET comments | Yes | Yes | Yes |
| POST comment | No | Yes | Yes |
| PUT own comment | No | Yes | Yes |
| PUT any comment | No | No | Yes |
| DELETE own comment | No | Yes | Yes |
| DELETE any comment | No | No | Yes |
| GET /api/sites | No | No | Yes |
| POST /api/sites | No | No | Yes |

## Поток данных

```mermaid
sequenceDiagram
    participant W as Widget
    participant S as Fastify Server
    participant P as Prisma
    participant DB as PostgreSQL

    W->>S: POST /api/comments {body, siteId}
    S->>S: auth.middleware (JWT)
    S->>S: validate input
    S->>P: prisma.comment.create()
    P->>DB: INSERT INTO comments
    DB-->>P: comment row
    P-->>S: Comment object
    S-->>W: 201 {comment + user}
```
