---
paths:
  - "packages/effect/**"
  - "packages/api/**"
---

# Effect-TS Patterns

## Services

- `Database` -- Drizzle database access
- `Auth` -- Better-Auth instance

## Typed Errors

| Error | Use Case |
|-------|----------|
| `DatabaseError` | Database operation failures |
| `NotFoundError` | Entity not found |
| `UnauthorizedError` | Not authenticated |
| `SessionExpiredError` | Session expired |
| `PaymentError` | Payment processing failures |
| `SubscriptionError` | Subscription issues |
| `ValidationError` | Input validation failures |

## Creating Errors

```typescript
import { DatabaseError, NotFoundError } from "@alphaforge/effect";

new DatabaseError({ message: "Failed to fetch user", cause: error })
new NotFoundError({ entity: "User", id: userId })
```

## Database Access with `withDatabase()`

```typescript
import { withDatabase, Effect, DatabaseError, NotFoundError } from "@alphaforge/effect";

const getUser = Effect.gen(function* () {
  const user = yield* withDatabase((db) =>
    Effect.tryPromise({
      try: () => db.query.user.findFirst({ where: (u, { eq }) => eq(u.id, id) }),
      catch: (error) => new DatabaseError({ message: "Failed to fetch", cause: error }),
    })
  );
  if (!user) {
    return yield* Effect.fail(new NotFoundError({ entity: "User", id }));
  }
  return user;
});
```

## Utility Helpers (`packages/effect/src/utils.ts`)

```typescript
import { withRetry, withTimeout, tryDatabaseOperation, orNull } from "@alphaforge/effect";

withRetry(effect, { times: 3, baseDelayMs: 100 })
withTimeout(effect, 5000)
tryDatabaseOperation(() => db.query.user.findMany(), "Failed to fetch users")
orNull(effect)
```

## Layers

The `effectProcedure` automatically creates a layer with Database and Auth services:

```typescript
effectProcedure.use(({ ctx, next }) => {
  return next({
    ctx: { ...ctx, layer: createAppLive(ctx.db, ctx.auth) },
  });
});
```
