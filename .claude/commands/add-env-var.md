---
description: Add a new environment variable across all required files
allowed-tools: Read, Edit, Glob, Grep
argument-hint: [VAR_NAME]
---

Add a new environment variable named "$ARGUMENTS" to the project.

## Steps

1. Determine the variable scope:
   - **Server-only**: Add to `packages/env/src/server.ts`
   - **Client-side**: Add to `packages/env/src/web.ts` (must be prefixed with `VITE_`)

2. Read the appropriate env file and add the variable with a Zod validator:

For server variables (`packages/env/src/server.ts`):
```typescript
$ARGUMENTS: z.string().min(1),
// or optional:
$ARGUMENTS: z.string().min(1).optional(),
// or URL:
$ARGUMENTS: z.url(),
// or enum:
$ARGUMENTS: z.enum(["option1", "option2"]).default("option1"),
```

For client variables (`packages/env/src/web.ts`):
```typescript
VITE_$ARGUMENTS: z.string().min(1).optional(),
```

3. Add to Cloudflare deployment bindings in `packages/infra/alchemy.run.ts`:

For public values:
```typescript
$ARGUMENTS: alchemy.env.$ARGUMENTS!,
```

For secrets:
```typescript
$ARGUMENTS: alchemy.secret.env.$ARGUMENTS!,
```

4. Add to `.env.example` with a descriptive comment and placeholder value.

5. Document in the GitHub Actions section of `.env.example` if it needs to be set in CI/CD:
   - Secrets (API keys, tokens): Add under "GitHub Secrets" section
   - Public values (URLs, IDs): Add under "GitHub Variables" section
