# System Architecture

## Project Overview

Talksy is a modern, lightweight open-source comments widget that can be easily integrated into any website via npm or CDN. The widget communicates directly with a cloud database without requiring a dedicated server.

## High-Level Architecture

```
[Website Owner's Site]
   ↓
[JS Widget (React + built-in API)]
   ├─ api.getComments()        → load comments
   ├─ api.postComment()        → submit a comment
   ├─ api.login()              → authenticate via magic link
   └─ api.subscribeComments()  → realtime updates
   ↓
[Cloud DB (Supabase/PostgreSQL)]
   ├─ Tables: Comments, Users, Sites
   └─ Realtime → push new comments to all clients
```

## Project Structure

```
comments-widget/
├─ package.json
├─ tsconfig.json
├─ vite.config.ts
├─ .env                    # DB URL, Realtime and Auth keys
├─ .env.example            # Example configuration
├─ public/                 # static files
├─ src/
│   ├─ index.ts            # widget entry point
│   ├─ App.tsx             # main widget component
│   ├─ components/         # UI components
│   │   ├─ CommentForm.tsx
│   │   ├─ CommentList.tsx
│   │   ├─ CommentItem.tsx
│   │   └─ AuthButton.tsx
│   ├─ hooks/              # custom hooks
│   │   ├─ useComments.ts
│   │   └─ useAuth.ts
│   ├─ services/           # mini-API layer
│   │   ├─ api.ts          # get/post comments, login, logout
│   │   ├─ db.ts           # Supabase client initialization
│   │   └─ realtime.ts     # Realtime DB connection
│   ├─ styles/             # CSS/Tailwind
│   │   └─ index.css
│   ├─ types/              # TypeScript types
│   │   └─ index.ts
│   └─ utils/              # utilities
│       ├─ formatDate.ts
│       └─ validators.ts
├─ migrations/             # SQL migrations
│   └─ 001_initial_schema.sql
└─ README.md
```

## Architecture Rules

- The widget must work as a standalone embeddable unit — no server dependency.
- All communication goes through the Supabase client SDK directly from the browser.
- The `services/` layer is the only place that interacts with Supabase. Components and hooks must never call Supabase directly.
- Hooks in `hooks/` are the only bridge between `services/` and `components/`. Components must not import from `services/`.
- The `types/` directory is the single source of truth for all shared TypeScript interfaces.
- One component per file. File name must match the exported component name.
- Utilities in `utils/` must be pure functions with no side effects.
