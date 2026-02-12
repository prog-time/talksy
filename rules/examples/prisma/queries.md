# Prisma Query Examples

## SELECT — findMany с include

```typescript
// Получить комментарии сайта с данными пользователя
const comments = await prisma.comment.findMany({
  where: {
    siteId: 'uuid-here',
    status: 'VISIBLE',
  },
  include: {
    user: {
      select: { id: true, displayName: true, avatarUrl: true },
    },
  },
  orderBy: { createdAt: 'asc' },
});
```

## SELECT — findUnique

```typescript
// Найти один комментарий по ID
const comment = await prisma.comment.findUnique({
  where: { id: commentId },
  include: {
    user: { select: { id: true, displayName: true, avatarUrl: true } },
  },
});

if (!comment) throw new Error('Comment not found');
```

## SELECT — с пагинацией

```typescript
const page = 1;
const limit = 20;

const [comments, total] = await Promise.all([
  prisma.comment.findMany({
    where: { siteId, status: 'VISIBLE' },
    include: { user: true },
    orderBy: { createdAt: 'asc' },
    skip: (page - 1) * limit,
    take: limit,
  }),
  prisma.comment.count({
    where: { siteId, status: 'VISIBLE' },
  }),
]);
```

## INSERT — create с include

```typescript
const comment = await prisma.comment.create({
  data: {
    body: 'Great post!',
    siteId: 'uuid-here',
    userId: 'uuid-here',
    parentId: null,
  },
  include: {
    user: { select: { id: true, displayName: true, avatarUrl: true } },
  },
});
```

## UPDATE

```typescript
const updated = await prisma.comment.update({
  where: { id: commentId },
  data: { body: 'Updated text' },
  include: {
    user: { select: { id: true, displayName: true, avatarUrl: true } },
  },
});
```

## DELETE

```typescript
await prisma.comment.delete({
  where: { id: commentId },
});
```

## SELECT — count

```typescript
const count = await prisma.comment.count({
  where: { siteId, status: 'VISIBLE' },
});
```

## SELECT — вложенные треды

```typescript
// Получить комментарии верхнего уровня с первым уровнем ответов
const comments = await prisma.comment.findMany({
  where: {
    siteId,
    status: 'VISIBLE',
    parentId: null, // только top-level
  },
  include: {
    user: { select: { id: true, displayName: true, avatarUrl: true } },
    replies: {
      where: { status: 'VISIBLE' },
      include: {
        user: { select: { id: true, displayName: true, avatarUrl: true } },
      },
      orderBy: { createdAt: 'asc' },
    },
  },
  orderBy: { createdAt: 'asc' },
});
```

## Transaction

```typescript
// Удалить пользователя и все его комментарии атомарно
await prisma.$transaction([
  prisma.comment.deleteMany({ where: { userId } }),
  prisma.user.delete({ where: { id: userId } }),
]);
```

## Rules

| Rule | Description |
|------|-------------|
| select для user | Никогда не возвращать `passwordHash` |
| include vs select | `include` для связей, `select` для конкретных полей |
| findUnique + null check | Всегда проверять результат на null |
| orderBy | Явно указывать направление сортировки |
| skip/take | Для пагинации, не offset/limit |
| Promise.all | Параллелить count и findMany |
| Нет raw SQL | Использовать Prisma Client API, не `$queryRaw` |
