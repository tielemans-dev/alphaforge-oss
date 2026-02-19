---
paths:
  - "packages/api/**"
---

# tRPC Router Conventions

## Procedure Types

- `publicProcedure` -- No authentication required
- `protectedProcedure` -- Requires authenticated session (access `ctx.session`)
- `effectProcedure` -- Protected + Effect layer for typed error handling (access `ctx.layer`)

## Router Pattern

```typescript
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../index";

export const exampleRouter = router({
  getItem: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(({ input }) => { /* ... */ }),

  createItem: protectedProcedure
    .input(z.object({ name: z.string() }))
    .mutation(({ ctx, input }) => { /* ... */ }),
});
```

## Effect Procedure Pattern

```typescript
import { DatabaseError, Effect, NotFoundError, withDatabase } from "@alphaforge/effect";
import { effectProcedure, runEffect } from "../index";

getUser: effectProcedure
  .input(z.object({ id: z.string() }))
  .query(({ ctx, input }) => {
    return runEffect(
      Effect.gen(function* () {
        const result = yield* withDatabase((db) =>
          Effect.tryPromise({
            try: () => db.query.user.findFirst({ where: (u, { eq }) => eq(u.id, id) }),
            catch: (error) => new DatabaseError({ message: "Failed to fetch", cause: error }),
          })
        );
        if (!result) {
          return yield* Effect.fail(new NotFoundError({ entity: "User", id: input.id }));
        }
        return result;
      }),
      ctx.layer
    );
  }),
```

## Key Rules

- Use `.query()` for reads, `.mutation()` for writes
- Always validate input with Zod via `.input()`
- Export all routers from `appRouter` in `packages/api/src/routers/index.ts`
- Errors are automatically mapped to tRPC error codes via `mapErrorToTRPC()`
