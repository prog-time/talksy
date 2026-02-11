# Config Types

Configuration interfaces for widget settings and site options.

## SiteSettings

Stored as JSONB in the `sites` table. Represents per-site configuration.

```typescript
export interface SiteSettings {
  theme: Theme;
  allow_anonymous: boolean;
  moderation_mode: 'auto' | 'manual';
  max_comment_length: number;
}
```

Key rules:
- Every field is required — the database provides defaults, so the client always receives a full object.
- `theme` uses the `Theme` union type, not a raw string.
- `moderation_mode` is a literal union, not an enum.

## WidgetConfig

Passed by the host site when initializing the widget. Represents user-facing options.

```typescript
export interface WidgetConfig {
  siteId: string;
  theme?: Theme;
  primaryColor?: string;
  allowReplies?: boolean;
  maxDepth?: number;
}
```

Key rules:
- Only `siteId` is required — everything else has sensible defaults.
- Optional fields must have default values applied at the component level, not in the type.
- `primaryColor` accepts any valid CSS color string.

## Separating internal vs external types

```typescript
// Internal — used inside the widget codebase
interface CommentWithMeta extends Comment {
  isOptimistic: boolean;
  localId: string;
}

// External — exported as part of the public API
export interface WidgetConfig { /* ... */ }
```

Key rules:
- Only types needed by consumers are exported from the package.
- Internal-only types (optimistic state, intermediate transforms) stay unexported.
- Use `extends` to add internal fields to a base model. Never pollute the base model with UI-only properties.
