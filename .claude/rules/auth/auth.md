---
paths:
  - "packages/auth/**"
  - "apps/web/src/lib/auth*"
---

# Authentication (Better-Auth + Polar)

## Server-Side Auth Factory

Auth is created via factory function with environment injection:

```typescript
// packages/auth/src/index.ts
export function createAuth(database: Database, authEnv: AuthEnv) {
  return betterAuth({
    database: drizzleAdapter(database, { provider: "sqlite", schema }),
    plugins: [polar({ ... }), tanstackStartCookies()],
  });
}
```

## Frontend Auth Client

```typescript
import { authClient } from "@/lib/auth-client";

await authClient.signIn.email({ email, password });
await authClient.signUp.email({ email, password, name });
await authClient.signOut();
const session = await authClient.getSession();
```

## Polar Payments

Configure products in `packages/auth/src/index.ts`:

```typescript
checkout({
  products: [
    { productId: "YOUR_POLAR_PRODUCT_ID", slug: "pro" },
  ],
  successUrl: authEnv.POLAR_SUCCESS_URL,
  authenticatedUsersOnly: true,
}),
```

Get product IDs from the [Polar.sh dashboard](https://polar.sh).
