# Components

## Component Map

| Component      | File                          | Purpose                                   |
|----------------|-------------------------------|-------------------------------------------|
| `App`          | `src/App.tsx`                 | Root widget component, wires hooks to UI  |
| `AuthButton`   | `src/components/AuthButton.tsx` | Sign-in form (magic link) / user info + logout |
| `CommentForm`  | `src/components/CommentForm.tsx` | Textarea + submit button for new comments |
| `CommentList`  | `src/components/CommentList.tsx` | Renders list of comments with loading/empty states |
| `CommentItem`  | `src/components/CommentItem.tsx` | Single comment display (author, date, content) |

## Component Rules

- One component per file. File name = component name (PascalCase).
- All components are functional (`React.FC`). No class components.
- Components must not call API or Supabase directly. Data comes through props or hooks.
- Every component that accepts props must have a dedicated `interface` for its props, defined in the same file.
- Components that render conditionally on auth state must use the `useAuth` hook.
- `CommentForm` must be hidden when the user is not authenticated (return `null`).
- `CommentList` must handle three states: loading, empty, and populated.
- `CommentItem` must display a fallback (`'Anonymous'`) when user data is missing.

## Props Interface Rules

- Props interfaces are named `{ComponentName}Props`.
- Optional props must have a sensible default (either via destructuring or `defaultProps`-style defaults in destructuring).
- Callback props must be typed as functions with explicit argument and return types.

```typescript
// Correct
interface CommentFormProps {
  onSubmit: (content: string) => Promise<void>;
  parentId?: string;
  placeholder?: string;
}

// Wrong — avoid `any`, avoid untyped callbacks
interface CommentFormProps {
  onSubmit: Function;
  parentId?: any;
}
```

## State Management Rules

- Use `useState` for local component state (form inputs, UI toggles).
- Use hooks (`useAuth`, `useComments`) for shared/global state.
- Never lift state higher than necessary. If only one component needs it, keep it local.
- Form submission states (`submitting`, `sending`) must disable the submit button while active.
