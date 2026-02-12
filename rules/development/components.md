# Components

## Component Map (Widget)

| Component | File | Purpose |
|-----------|------|---------|
| `App` | `src/widget/App.tsx` | Root widget component |
| `CommentForm` | `src/widget/components/CommentForm.tsx` | Textarea + submit button |
| `CommentList` | `src/widget/components/CommentList.tsx` | Список комментариев с loading/empty states |
| `CommentItem` | `src/widget/components/CommentItem.tsx` | Отдельный комментарий (автор, дата, текст) |

## Component Rules

- Один компонент на файл. Имя файла = имя компонента (PascalCase).
- Все компоненты функциональные (`React.FC`). Нет class components.
- Компоненты не вызывают API напрямую. Данные приходят через props или через `api/client.ts`.
- Каждый компонент с props имеет dedicated `interface` в том же файле.
- `CommentForm` скрывается когда пользователь не аутентифицирован.
- `CommentList` обрабатывает три состояния: loading, empty, populated.
- `CommentItem` показывает fallback (`'Anonymous'`) при отсутствии данных пользователя.

## Props Interface Rules

- Имя: `{ComponentName}Props`.
- Optional props должны иметь дефолтное значение в destructuring.
- Callback props типизируются с явными аргументами и return type.

```typescript
// Correct
interface CommentFormProps {
  onSubmit: (body: string) => Promise<void>;
  parentId?: string;
  placeholder?: string;
}

// Wrong
interface CommentFormProps {
  onSubmit: Function;
  parentId?: any;
}
```

## State Management Rules

- `useState` для локального состояния компонента (form inputs, UI toggles).
- Данные от API загружаются через `api/client.ts` в компоненте (или в App и передаются как props).
- Не поднимать state выше необходимого.
- Submit button disabled во время запроса или при пустом input.

## Widget API Integration

Widget общается с backend только через `api/client.ts`:

```typescript
// src/widget/api/client.ts
const API_URL = window.__COMMENTS_API_URL__ || '';

export const api = {
  getComments: (siteId: string) =>
    fetch(`${API_URL}/api/comments?siteId=${siteId}`).then(handleResponse),

  postComment: (body: string, siteId: string, token: string) =>
    fetch(`${API_URL}/api/comments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ body, siteId }),
    }).then(handleResponse),
};
```

Components никогда не импортируют из `api/client.ts` напрямую — только App передаёт данные и callbacks как props.
