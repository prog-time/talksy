# Prisma Schema Examples

## Полная schema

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

## Паттерны

### UUID первичные ключи

```prisma
id String @id @default(uuid()) @db.Uuid
```

### camelCase -> snake_case mapping

```prisma
// Модель в camelCase, таблица в snake_case
model Comment {
  siteId    String @map("site_id") @db.Uuid
  createdAt DateTime @map("created_at") @db.Timestamptz
  @@map("comments")
}
```

### Self-referencing relation (треды)

```prisma
parent  Comment? @relation("CommentReplies", fields: [parentId], references: [id], onDelete: Cascade)
replies Comment[] @relation("CommentReplies")
```

### Enum с mapping

```prisma
enum CommentStatus {
  VISIBLE
  HIDDEN
  DELETED

  @@map("comment_status")  // snake_case в БД
}
```

### JSON column с дефолтом

```prisma
settings Json @default("{}")
```

## Rules

| Rule | Description |
|------|-------------|
| UUID PK | Все первичные ключи — `@default(uuid()) @db.Uuid` |
| Timestamptz | Все даты — `@db.Timestamptz` |
| @map | camelCase fields -> snake_case columns |
| @@map | PascalCase model -> snake_case table |
| onDelete: Cascade | Все FK с каскадным удалением |
| Индексы на FK | `@@index([siteId])` на все FK |
| @updatedAt | Prisma автоматически обновляет при update |

## Миграции

```bash
# Разработка — создать миграцию
npx prisma migrate dev --name add_comments_table

# Production — применить миграции
npx prisma migrate deploy

# Сгенерировать клиент (после изменения schema)
npx prisma generate

# Сбросить и пересоздать БД (только dev!)
npx prisma migrate reset
```
