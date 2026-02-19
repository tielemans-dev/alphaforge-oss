import type { Auth as BetterAuthType } from "@alphaforge/auth";
import { Context, Effect, Layer } from "effect";

export type BetterAuth = BetterAuthType;

export class Auth extends Context.Tag("Auth")<Auth, BetterAuth>() {
	static Live = (auth: BetterAuth) => Layer.succeed(this, auth);
}

/**
 * Access the auth service within an Effect context.
 * Use Effect.tryPromise inside fn to handle async operations with proper error types.
 */
export const withAuth = <A, E>(
	fn: (auth: BetterAuth) => Effect.Effect<A, E, never>
): Effect.Effect<A, E, Auth> => Effect.flatMap(Auth, fn);
