# Comments App — Self-hosted Comments Service

Монолитный self-hosted комментариевый сервис. Один npm-пакет: backend, widget, admin, миграции, сборка, конфиги.

## Tech Stack

- **Node.js 20+ / Fastify 4+ / TypeScript 5.3+** — backend
- **Prisma 5+** — ORM (PostgreSQL 15+)
- **React 18+ / Vite 5+** — widget
- **TailwindCSS 3.4+** with `cw-` prefix — widget styles
- **JWT (jsonwebtoken)** — authentication
- **Docker** — deployment
- No Redux, no Express, no GraphQL, no Supabase

## Project Structure

```
src/
├─ server/
│   ├─ index.ts              # backend entry point
│   ├─ app.ts                # Fastify init
│   ├─ routes/               # endpoint definitions + JSON Schema
│   ├─ controllers/          # request/response handling
│   ├─ services/             # business logic + Prisma
│   ├─ middleware/            # auth (JWT), rate limiting
│   ├─ utils/                # jwt.ts, logger.ts
│   └─ config/               # env.ts, prisma.ts
├─ widget/
│   ├─ main.tsx              # widget entry point
│   ├─ App.tsx               # root component
│   ├─ components/           # CommentList, CommentForm, CommentItem
│   ├─ api/client.ts         # fetch to backend API
│   └─ styles/widget.css     # TailwindCSS
└─ admin/                    # MVP v2
prisma/                      # schema.prisma + migrations
public/                      # widget-loader.js
scripts/                     # build-widget, seed, create-site
```

## Architecture Constraints

- **Only `server/services/`** talks to Prisma. Controllers never import Prisma.
- **Controllers** handle HTTP (req/reply), call services. No DB logic.
- **Services** are pure business logic — no HTTP objects (req/reply).
- **Widget** communicates only through `api/client.ts` → `fetch()` → Backend API.
- **Middleware** — Fastify preHandler functions. No business logic.
- One component per file. File name = component name.
- No circular imports between layers.
- Widget builds to a single IIFE file: `dist/widget/widget.js`.

## Code Style

- **Components**: PascalCase, named exports, `React.FC<Props>`. No class components.
- **Controllers/Services**: `camelCase.controller.ts` / `camelCase.service.ts`. Named export as object.
- **Types**: `interface` for objects, `type` for unions. Use `import type`. No `any` — use `unknown`.
- **DTOs**: `{Action}{Entity}Dto` (e.g., `CreateCommentDto`). Separate from Prisma types.
- **Props**: dedicated `{ComponentName}Props` interface. Typed callbacks, no `Function`.
- **Imports order**: (1) Node.js built-ins, (2) external packages, (3) internal modules, (4) types. Blank line between groups.
- **Comments**: explain *why*, not *what*. JSDoc only on public API. Use `// TODO:` and `// FIXME:`.
- **Naming**: see `rules/development/code-style.md` for full table.

## Backend Patterns

- Fastify route plugins with JSON Schema validation (`additionalProperties: false`).
- Auth via JWT: `Authorization: Bearer <token>`. Middleware adds `req.user`.
- Password hashing: `bcryptjs`, salt rounds = 12.
- Rate limiting: `@fastify/rate-limit` (100 req/min auth, 30 req/min comments).
- CORS: whitelist from `CORS_ORIGINS` env + `sites.domain`.
- Error responses: `{ error: { message, code } }`.
- Health check: `GET /health`.

## Database

- 3 tables: `sites`, `users`, `comments`. Managed by Prisma.
- All PKs: UUID. All timestamps: TIMESTAMPTZ.
- Prisma field names: camelCase. DB columns: snake_case (`@map`).
- FK cascade: `onDelete: Cascade` on all relations.
- Authorization: server-side (middleware + controllers), not DB-level.

## Security

- All auth/authorization on server. Widget has no secrets.
- JWT secret from `JWT_SECRET` env (min 32 chars).
- Never `dangerouslySetInnerHTML`. React escaping handles XSS.
- Prisma: parameterized queries. No raw SQL with string interpolation.
- Double validation: JSON Schema (Fastify) + DB constraints (Prisma).
- `.env` in `.gitignore`. Never commit real keys.

## Commands

```bash
npm run dev          # dev server (backend + widget HMR)
npm run build        # build backend + widget
npm run start        # production server
npm run migrate      # Prisma migrations
npm run seed         # test data
npm run lint         # lint TypeScript
npm run test         # vitest
```

## Rules Reference

Full rules and code examples: `rules/README.md`
- Project rules: `rules/` (architecture, tech stack, database, security, checklist)
- Development rules: `rules/development/` (code style, components, API/hooks, config, UX)
- Code examples: `rules/examples/` (server, prisma, react, typescript)
