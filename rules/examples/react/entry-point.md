# Entry Point Example

## Widget class (`src/index.ts`)

The entry point exposes a `CommentsWidget` class that host sites use to mount/unmount the widget.

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';

import { App } from './App';

import type { WidgetConfig } from './types';

import './styles/index.css';

class CommentsWidget {
  private root: ReactDOM.Root | null = null;

  /** Initialize the widget in a DOM container. */
  init(containerId: string, config: WidgetConfig) {
    const container = document.getElementById(containerId);
    if (!container) {
      throw new Error(`Container with id "${containerId}" not found`);
    }

    this.root = ReactDOM.createRoot(container);
    this.root.render(React.createElement(App, { config }));
  }

  /** Unmount the widget and clean up. */
  destroy() {
    if (this.root) {
      this.root.unmount();
      this.root = null;
    }
  }
}

// Register on window for UMD/CDN usage
if (typeof window !== 'undefined') {
  (window as any).CommentsWidget = CommentsWidget;
}

export default CommentsWidget;
```

## Host site usage (npm)

```html
<div id="comments"></div>

<script type="module">
  import CommentsWidget from 'comments-widget';

  const widget = new CommentsWidget();
  widget.init('comments', {
    siteId: 'my-site-id',
    theme: 'light',
  });
</script>
```

## Host site usage (CDN / UMD)

```html
<div id="comments"></div>
<script src="https://cdn.example.com/comments-widget.umd.js"></script>
<script>
  const widget = new CommentsWidget();
  widget.init('comments', { siteId: 'my-site-id' });
</script>
```

## Rules

- This is the **only** file that uses `export default`. All other files use named exports.
- The class is the public API surface. Keep it minimal: `init` and `destroy`.
- `init` must throw immediately if the container element is not found — fail fast.
- `destroy` must be idempotent — calling it twice does nothing.
- JSDoc is added here because this is the public API. Internal files do not need JSDoc.
- The `(window as any)` cast is acceptable only in this file for UMD compatibility.
