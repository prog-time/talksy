# Tech Stack

## Frontend

- **React 18+** + **TypeScript** — type-safe component-based frontend
- **Vite** — build tool and dev server
- **TailwindCSS** — utility-first CSS with `cw-` prefix to avoid host site conflicts
- **React Hooks** — state management and side effects (no class components)

## Backend / Database

- **Supabase** — cloud PostgreSQL with Realtime and Auth
- **PostgreSQL** — primary data store
- **Row-Level Security (RLS)** — row-level access control on all tables

## Authentication

- **Supabase Auth** — built-in authentication provider
- **Magic Links** — passwordless email sign-in (primary method)
- **OAuth** — optional social provider integration (GitHub)

## Version Constraints

| Package                  | Min Version |
|--------------------------|-------------|
| react                    | ^18.2.0     |
| react-dom                | ^18.2.0     |
| @supabase/supabase-js    | ^2.38.0     |
| typescript               | ^5.3.0      |
| vite                     | ^5.0.0      |
| tailwindcss              | ^3.4.0      |

## Stack Rules

- No additional state management libraries (Redux, Zustand, etc.). Use React hooks and context only.
- No additional CSS frameworks or component libraries. TailwindCSS only.
- No server-side code. The widget is a purely client-side library.
- The build output must produce both ES module and UMD formats.
- Bundle size target: <100KB gzipped.
