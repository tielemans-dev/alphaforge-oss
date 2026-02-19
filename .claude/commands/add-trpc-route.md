---
description: Add a new tRPC route to the API package
allowed-tools: Read, Write, Edit, Glob, Grep
argument-hint: [routeName]
---

Add a new tRPC route named "$ARGUMENTS" to the API.

## Steps

1. Read `packages/api/src/routers/index.ts` to understand the current appRouter structure.

2. Determine the appropriate procedure type based on the route's needs:
   - `publicProcedure` -- No authentication required
   - `protectedProcedure` -- Requires authenticated session (access `ctx.session`)
   - `effectProcedure` -- Protected + Effect layer for typed error handling (access `ctx.layer`)

3. If this is a new domain that warrants its own router file, create it at `packages/api/src/routers/$ARGUMENTS.ts` following this pattern:

```typescript
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../index";

export const $ARGUMENTSRouter = router({
  // routes here
});
```

Then merge it into `appRouter` in `packages/api/src/routers/index.ts`.

4. If using `effectProcedure`, follow this pattern:

```typescript
import { DatabaseError, Effect, NotFoundError, withDatabase } from "@alphaforge/effect";
import { z } from "zod";
import { effectProcedure, runEffect } from "../index";

routeName: effectProcedure
  .input(z.object({ /* input schema */ }))
  .query(({ ctx, input }) => {
    return runEffect(
      Effect.gen(function* () {
        const result = yield* withDatabase((db) =>
          Effect.tryPromise({
            try: () => db.query.tableName.findFirst({ /* ... */ }),
            catch: (error) => new DatabaseError({ message: "Failed to fetch", cause: error }),
          })
        );
        if (!result) {
          return yield* Effect.fail(new NotFoundError({ entity: "EntityName", id: input.id }));
        }
        return result;
      }),
      ctx.layer
    );
  }),
```

5. Use `.query()` for read operations, `.mutation()` for write operations.

6. Add Zod input validation with `.input(z.object({ ... }))`.

7. Export the route from `packages/api/src/routers/index.ts` in the `appRouter`.
