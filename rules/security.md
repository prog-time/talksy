# Security

## Core Principles

1. **No secret keys in client code.** Only the Supabase ANON KEY (public by design) is used on the frontend.
2. **RLS on every table.** No table must exist without Row-Level Security enabled.
3. **Double validation.** All data must be validated both on the client (UX) and in the database (CHECK constraints).
4. **XSS protection.** User-generated content must be rendered via React's default escaping (`{content}`). Never use `dangerouslySetInnerHTML`.

## RLS Policy Rules

- `sites`: read-only for everyone. No public write access.
- `users`: users can SELECT and UPDATE only their own rows (`auth.uid() = id`).
- `comments`:
  - SELECT: everyone (no restriction).
  - INSERT: authenticated users only, and `user_id` must match `auth.uid()`.
  - UPDATE/DELETE: only the author (`auth.uid() = user_id`).

## Validation Rules

| What                  | Client-side                          | Database-side                                    |
|-----------------------|--------------------------------------|--------------------------------------------------|
| Comment content       | `validateComment()` in utils         | `CHECK (length(content) > 0 AND length(content) <= 1000)` |
| Comment status        | not user-editable                    | `CHECK (status IN ('pending', 'approved', 'rejected'))` |
| Spam detection        | regex patterns in `validators.ts`    | —                                                |
| Email format          | `<input type="email" required>`      | handled by Supabase Auth                         |

## Security Recommendations

- Never commit `.env` with real keys.
- Use `SECURITY DEFINER` only for functions that need elevated access (e.g., auto-creating user records on sign-up).
- Do not expose service role keys in any client-side code.
- Sanitize all user inputs before rendering even though React escapes by default — defense in depth.
