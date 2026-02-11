# Configuration

## Environment Variables

All environment variables must be prefixed with `VITE_` (Vite requirement for client-side access).

| Variable                  | Purpose                        | Required |
|---------------------------|--------------------------------|----------|
| `VITE_SUPABASE_URL`       | Supabase project URL           | yes      |
| `VITE_SUPABASE_ANON_KEY`  | Supabase anonymous public key  | yes      |
| `VITE_DEFAULT_SITE_ID`    | Default site identifier        | no       |
| `VITE_DEFAULT_THEME`      | Default theme (light/dark)     | no       |
| `VITE_MAX_COMMENT_LENGTH` | Max comment length              | no       |

### Rules

- `.env` must never be committed. It must be in `.gitignore`.
- `.env.example` must exist with placeholder values for all variables.
- The Supabase client initialization must throw an error if required variables are missing.

## Vite Build

- Output formats: ES module (`es`) and UMD.
- Library entry point: `src/index.ts`.
- `react` and `react-dom` are external dependencies (not bundled).
- UMD global name: `CommentsWidget`.

## TailwindCSS

- All Tailwind classes must use the `cw-` prefix to avoid conflicts with the host site.
- Content paths: `./index.html` and `./src/**/*.{js,ts,jsx,tsx}`.
- No custom Tailwind plugins unless explicitly needed.

## Utility Functions

Utilities live in `src/utils/`. Rules:

- Every utility must be a pure function (no side effects, no imports from `services/`).
- One function per file, named after the function.
- `formatDate` — returns relative time strings ("just now", "5m ago", "3h ago", "2d ago") for recent dates, and `toLocaleDateString()` for anything older than 7 days.
- `validateComment` — returns `null` if valid, or a string error message. Must check for empty content, max length, and basic spam patterns.
