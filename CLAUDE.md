# Talksy — Comments Widget

Lightweight, open-source embeddable comments widget. No backend — works directly with Supabase from the browser.

## Tech Stack

- **React 18+ / TypeScript / Vite** — frontend
- **Supabase** (PostgreSQL + Realtime + Auth) — backend
- **TailwindCSS** with `cw-` prefix — styling
- No Redux, no extra CSS libs, no server-side code

## Project Structure

```
src/
├─ index.ts              # widget entry point (only default export)
├─ App.tsx               # root component
├─ components/           # UI components (PascalCase.tsx)
├─ hooks/                # custom hooks (useAuth, useComments)
├─ services/             # Supabase API layer (api.ts, db.ts, realtime.ts)
├─ types/                # shared TypeScript interfaces
├─ styles/               # Tailwind CSS
└─ utils/                # pure utility functions
migrations/              # SQL migrations (NNN_description.sql)
rules/                   # project rules & code examples
```

## Architecture Constraints

- Dependency flow: `types` <- `services` <- `hooks` <- `components` <- `App` <- `index`. No circular imports.
- Only `services/` talks to Supabase. Components and hooks never import `@supabase/supabase-js` directly.
- Hooks are the bridge between services and components. Components never import from `services/`.
- One component per file. File name = exported component name.
- Utilities are pure functions with no side effects.

## Code Style

- **Components**: PascalCase, named exports, `React.FC<Props>`. No class components, no default exports (except `index.ts`).
- **Hooks**: camelCase with `use` prefix. Return objects `{ data, loading }`, not tuples. Wrap returned functions in `useCallback`.
- **Types**: `interface` for object shapes, `type` for unions/intersections. Use `import type` for type-only imports.
- **No `any`**. Use `unknown` + narrowing. Catch blocks: `catch (err: unknown)`.
- **Props**: dedicated `{ComponentName}Props` interface in the same file. Typed callbacks, no `Function`.
- **Imports order**: (1) React/external, (2) internal services/hooks, (3) types, (4) styles. Blank line between groups.
- **Comments**: explain *why*, not *what*. JSDoc only on public API (`CommentsWidget` class). Use `// TODO:` and `// FIXME:`.
- **Naming**: see `rules/development/code-style.md` for full table (components, hooks, DB columns, env vars, etc.).

## Supabase Patterns

- Single client instance in `db.ts`. Never create multiple clients.
- Every query must check `error` and throw: `if (error) throw error;`.
- Realtime payloads lack joined data — always re-fetch the full row after an event.
- Always clean up subscriptions in `useEffect` cleanup (`supabase.removeChannel(channel)`).
- Auth: `getSession()` for initial state, `onAuthStateChange` for updates. Clean up listener on unmount.

## Database

- 3 tables: `sites`, `users`, `comments`. RLS enabled on all.
- Comments: everyone can read; authenticated users insert (own user_id only); author can update/delete.
- All timestamps are `TIMESTAMPTZ`. All PKs are UUID.
- Migrations are idempotent (`IF NOT EXISTS`, `CREATE OR REPLACE`).

## Security

- Only anon key in client code. Never service role key.
- Never use `dangerouslySetInnerHTML`. React escaping handles XSS.
- Double validation: client-side (`validateComment`) + DB-level (`CHECK` constraints).
- `.env` is in `.gitignore`. Never commit real keys.

## Commands

```bash
npm run dev       # start dev server
npm run build     # typecheck + build (ES + UMD)
npm run preview   # preview production build
npm run lint      # lint TypeScript
```

## Rules Reference

Full rules and code examples: `rules/README.md`
- Project rules: `rules/` (architecture, tech stack, database, security, checklist)
- Development rules: `rules/development/` (code style, components, API/hooks, config, UX)
- Code examples: `rules/examples/` (typescript, react, supabase, sql)
