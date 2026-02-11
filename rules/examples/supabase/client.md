# Supabase Client

## Initialization pattern

The client is created once in `src/services/db.ts` and imported everywhere.

```typescript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});
```

## Rules

- **Single instance.** Never call `createClient` more than once. Import `supabase` from `db.ts`.
- **Fail fast.** Throw immediately if env vars are missing — don't silently return `undefined`.
- **Session persistence.** Always enable `persistSession` and `autoRefreshToken` for seamless UX.
- **Rate limiting.** Set `eventsPerSecond` to control realtime throughput (default: 10).
- **No service role key.** Only the anon key is used. The service role key must never appear in client code.
