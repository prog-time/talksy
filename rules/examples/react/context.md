# Context Examples

## Widget config context

Use React Context to pass the `WidgetConfig` down without prop-drilling through every component.

### Provider definition

```typescript
import React, { createContext, useContext } from 'react';

import type { WidgetConfig } from '../types';

// 1. Create context with undefined default
const WidgetConfigContext = createContext<WidgetConfig | undefined>(undefined);

// 2. Provider component
interface WidgetConfigProviderProps {
  config: WidgetConfig;
  children: React.ReactNode;
}

export const WidgetConfigProvider: React.FC<WidgetConfigProviderProps> = ({
  config,
  children,
}) => {
  return (
    <WidgetConfigContext.Provider value={config}>
      {children}
    </WidgetConfigContext.Provider>
  );
};

// 3. Custom hook with guard
export const useWidgetConfig = (): WidgetConfig => {
  const context = useContext(WidgetConfigContext);
  if (!context) {
    throw new Error('useWidgetConfig must be used within a WidgetConfigProvider');
  }
  return context;
};
```

### Usage in a component

```typescript
export const CommentForm: React.FC = () => {
  const { siteId, theme } = useWidgetConfig();
  // ...
};
```

## Rules

- Context default is `undefined`. The custom hook throws if used outside the provider — fail fast, clear error message.
- One context per concern. Do not merge unrelated data into a single context.
- Provider wraps `App` in the entry point. Components consume via the custom hook, never via `useContext` directly.
- Do not put frequently changing values (comments array, loading states) into context — use hooks for those. Context is for stable config that rarely changes.

## When to use Context vs Props vs Hooks

| Data type | Mechanism | Example |
|-----------|-----------|---------|
| Widget config (stable) | Context | `siteId`, `theme`, `primaryColor` |
| Auth state (session-lived) | Hook (`useAuth`) | `user`, `loading` |
| Comments data (dynamic) | Hook (`useComments`) | `comments`, `addComment` |
| Component-specific state | `useState` | `content`, `submitting` |
| One-level data passing | Props | `comment` to `CommentItem` |
