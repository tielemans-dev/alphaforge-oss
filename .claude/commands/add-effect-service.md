---
description: Add a new Effect-TS service with typed errors
allowed-tools: Read, Write, Edit, Glob, Grep
argument-hint: [serviceName]
---

Add a new Effect-TS service named "$ARGUMENTS" to the effect package.

## Steps

1. Read existing services for reference:
   - `packages/effect/src/services/database.ts`
   - `packages/effect/src/services/index.ts`

2. Create the service file at `packages/effect/src/services/$ARGUMENTS.ts`:

```typescript
import { Context, Effect, Layer } from "effect";

export type $ARGUMENTSClient = {
  // Define the service methods/properties
};

export class $ARGUMENTS extends Context.Tag("$ARGUMENTS")<
  $ARGUMENTS,
  $ARGUMENTSClient
>() {
  static Live = (instance: $ARGUMENTSClient) => Layer.succeed(this, instance);
}

export const with$ARGUMENTS = <A, E>(
  fn: (service: $ARGUMENTSClient) => Effect.Effect<A, E, never>
): Effect.Effect<A, E, $ARGUMENTS> => Effect.flatMap($ARGUMENTS, fn);
```

3. If the service needs custom error types, create them at `packages/effect/src/errors/$ARGUMENTS.ts`:

```typescript
import { Data } from "effect";

export class $ARGUMENTSError extends Data.TaggedError("$ARGUMENTSError")<{
  readonly message: string;
  readonly cause?: unknown;
}> {}
```

4. Export the error from `packages/effect/src/errors/index.ts`.

5. Export the service from `packages/effect/src/services/index.ts`.

6. If the service should be in the app layer, update `packages/effect/src/layers/live.ts`:
   - Import the new service
   - Add to `createAppLive` with `Layer.mergeAll`

7. If the service needs to be in tRPC, update `packages/api/src/index.ts`:
   - Pass the service instance to `createAppLive` in `effectProcedure`
   - Add the error type to `mapErrorToTRPC`
