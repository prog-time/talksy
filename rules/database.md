# Database

## Обзор

PostgreSQL 15+, управление схемой через Prisma. Три основные таблицы: `sites`, `users`, `comments`.

## Prisma Schema

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model Site {
  id        String   @id @default(uuid()) @db.Uuid
  slug      String   @unique
  name      String
  domain    String
  settings  Json     @default("{}")
  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz
  updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz

  comments Comment[]

  @@map("sites")
}

model User {
  id           String   @id @default(uuid()) @db.Uuid
  email        String   @unique
  passwordHash String   @map("password_hash")
  displayName  String   @map("display_name")
  avatarUrl    String?  @map("avatar_url")
  role         Role     @default(USER)
  createdAt    DateTime @default(now()) @map("created_at") @db.Timestamptz
  updatedAt    DateTime @updatedAt @map("updated_at") @db.Timestamptz

  comments Comment[]

  @@map("users")
}

model Comment {
  id        String        @id @default(uuid()) @db.Uuid
  body      String
  siteId    String        @map("site_id") @db.Uuid
  userId    String        @map("user_id") @db.Uuid
  parentId  String?       @map("parent_id") @db.Uuid
  status    CommentStatus @default(VISIBLE)
  createdAt DateTime      @default(now()) @map("created_at") @db.Timestamptz
  updatedAt DateTime      @updatedAt @map("updated_at") @db.Timestamptz

  site    Site     @relation(fields: [siteId], references: [id], onDelete: Cascade)
  user    User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  parent  Comment? @relation("CommentReplies", fields: [parentId], references: [id], onDelete: Cascade)
  replies Comment[] @relation("CommentReplies")

  @@index([siteId])
  @@index([parentId])
  @@index([userId])
  @@index([createdAt(sort: Desc)])
  @@map("comments")
}

enum Role {
  USER
  ADMIN

  @@map("role")
}

enum CommentStatus {
  VISIBLE
  HIDDEN
  DELETED

  @@map("comment_status")
}
```

## Таблицы

### sites

| Колонка | Тип | Описание |
|---------|-----|----------|
| id | UUID (PK) | Уникальный идентификатор |
| slug | VARCHAR UNIQUE | URL-slug сайта (например, `blog`) |
| name | VARCHAR | Отображаемое имя |
| domain | VARCHAR | Домен сайта (для CORS) |
| settings | JSONB | Настройки: тема, модерация, лимиты |
| created_at | TIMESTAMPTZ | Дата создания |
| updated_at | TIMESTAMPTZ | Дата обновления |

### users

| Колонка | Тип | Описание |
|---------|-----|----------|
| id | UUID (PK) | Уникальный идентификатор |
| email | VARCHAR UNIQUE | Email пользователя |
| password_hash | VARCHAR | Хеш пароля (bcrypt) |
| display_name | VARCHAR | Отображаемое имя |
| avatar_url | VARCHAR? | URL аватарки |
| role | ENUM (USER, ADMIN) | Роль пользователя |
| created_at | TIMESTAMPTZ | Дата создания |
| updated_at | TIMESTAMPTZ | Дата обновления |

### comments

| Колонка | Тип | Описание |
|---------|-----|----------|
| id | UUID (PK) | Уникальный идентификатор |
| body | TEXT | Текст комментария |
| site_id | UUID (FK -> sites) | Сайт |
| user_id | UUID (FK -> users) | Автор |
| parent_id | UUID? (FK -> comments) | Родительский комментарий (для тредов) |
| status | ENUM | VISIBLE / HIDDEN / DELETED |
| created_at | TIMESTAMPTZ | Дата создания |
| updated_at | TIMESTAMPTZ | Дата обновления |

## Индексы

| Индекс | Таблица | Колонка | Тип | Назначение |
|--------|---------|---------|-----|------------|
| idx_comments_site_id | comments | site_id | B-tree | Выборка по сайту |
| idx_comments_parent_id | comments | parent_id | B-tree | Загрузка тредов |
| idx_comments_user_id | comments | user_id | B-tree | Комментарии пользователя |
| idx_comments_created_at | comments | created_at DESC | B-tree | Сортировка по дате |

## Правила авторизации (Server-side)

Авторизация реализована в middleware и controllers, не на уровне БД.

| Действие | Правило |
|----------|---------|
| Чтение комментариев | Все (без аутентификации) |
| Создание комментария | Аутентифицированный пользователь |
| Редактирование комментария | Только автор |
| Удаление комментария | Автор или ADMIN |
| Управление сайтами | Только ADMIN |

## Правила миграций

| Правило | Описание |
|---------|----------|
| Инструмент | `prisma migrate dev` (разработка), `prisma migrate deploy` (production) |
| Нейминг | Prisma генерирует автоматически: `YYYYMMDDHHMMSS_description` |
| Каскады | FK всегда с `onDelete: Cascade` |
| Timestamps | Все даты — `@db.Timestamptz` |
| Mapping | Prisma camelCase -> snake_case в БД через `@map` |
| Enum mapping | `@@map` для snake_case имён в БД |
