---
paths:
  - "packages/env/**"
---

# Environment Variables (T3 Env)

## Server Variables (`packages/env/src/server.ts`)

- Use `z.string().min(1)` for required strings
- Use `z.url()` for URLs
- Use `z.enum([...]).default(...)` for enums with defaults
- Use `.optional()` for optional variables
- All env vars validated at build time via `createEnv`

## Client Variables (`packages/env/src/web.ts`)

- Must be prefixed with `VITE_`
- Configured in the `client` object with `clientPrefix: "VITE_"`
- Uses `(import.meta as any).env` as runtime env

## Adding a New Variable

1. Add Zod schema to `server.ts` or `web.ts`
2. Add binding in `packages/infra/alchemy.run.ts`
3. Update `.env.example` with placeholder value
