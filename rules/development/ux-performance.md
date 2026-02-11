# UX & Performance

## UX / UI Rules

1. **Loading indicators** — every async operation (fetching comments, submitting, sending magic link) must have a visible loading state.
2. **Error messages** — display clear, user-friendly error messages. Never show raw error objects or stack traces.
3. **Optimistic updates** — add the comment to the UI immediately after submission. If the server rejects it, remove it and show an error.
4. **Responsive design** — the widget must work on screens from 320px wide and up.
5. **Empty states** — always show a meaningful message when there are no comments ("No comments yet. Be the first!").
6. **Disabled states** — submit buttons must be disabled while a request is in flight or when the input is empty.
7. **Character counter** — the comment form must show a live `{current}/{max}` counter.

## Performance Rules

1. **Lazy loading** — load comments in batches on scroll (optional, future improvement).
2. **Bundle size** — target <100KB gzipped. Use tree-shaking, no unnecessary dependencies.
3. **Caching** — consider React Query or SWR for caching in future iterations.
4. **Debounce / Throttle** — realtime updates should be throttled to `eventsPerSecond: 10`.
5. **Cleanup** — all subscriptions (realtime channels, auth listeners) must be removed on component unmount.

## Customization Rules

1. **CSS variables** — expose CSS custom properties for colors so host sites can override them.
2. **Themes** — support `light` and `dark` themes via the `WidgetConfig.theme` option.
3. **Localization** — plan for i18n support in future (optional).
4. **Public hooks** — expose `useComments` and `useAuth` as part of the public API for advanced users.
