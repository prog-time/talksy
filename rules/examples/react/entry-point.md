# Entry Point Examples

## Widget main.tsx

```typescript
// src/widget/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';

import { App } from './App';

import './styles/widget.css';

const container = document.getElementById('comments-widget');

if (container) {
  const root = ReactDOM.createRoot(container);
  root.render(React.createElement(App));
}
```

## Widget-loader (public/widget-loader.js)

Скрипт, который владелец сайта вставляет на свою страницу:

```javascript
(function() {
  var script = document.currentScript;
  var siteId = script.getAttribute('data-site');
  var apiUrl = script.src.replace('/widget-loader.js', '');

  // Create container
  var container = document.createElement('div');
  container.id = 'comments-widget';
  script.parentNode.insertBefore(container, script.nextSibling);

  // Set globals for widget
  window.__COMMENTS_API_URL__ = apiUrl;
  window.__COMMENTS_SITE_ID__ = siteId;

  // Load widget bundle
  var widgetScript = document.createElement('script');
  widgetScript.src = apiUrl + '/widget/widget.js';
  document.head.appendChild(widgetScript);
})();
```

## Использование на сайте

```html
<!-- Простая вставка -->
<script src="https://comments.example.com/widget-loader.js" data-site="blog"></script>
```

Widget-loader автоматически:
1. Создаёт `<div id="comments-widget">` после скрипта.
2. Устанавливает `window.__COMMENTS_API_URL__` и `window.__COMMENTS_SITE_ID__`.
3. Загружает `widget.js` из того же origin.

## Сервер отдаёт статику

```typescript
// src/server/app.ts
import fastifyStatic from '@fastify/static';
import path from 'node:path';

app.register(fastifyStatic, {
  root: path.join(__dirname, '../../dist/widget'),
  prefix: '/widget/',
});

app.register(fastifyStatic, {
  root: path.join(__dirname, '../../public'),
  prefix: '/',
  decorateReply: false,
});
```

## Rules

| Rule | Description |
|------|-------------|
| Один entry point | `main.tsx` — единственная точка входа виджета |
| Нет class API | Виджет монтируется автоматически, не через `new Widget()` |
| Globals | `window.__COMMENTS_API_URL__` и `window.__COMMENTS_SITE_ID__` |
| widget-loader | Vanilla JS, без зависимостей, IIFE |
| Статика через Fastify | `@fastify/static` отдаёт widget.js и widget-loader.js |
| data-site атрибут | siteId передаётся через атрибут скрипта |
