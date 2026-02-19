import type { Database as DrizzleDB } from "@alphaforge/db";
import { Context, Effect, Layer } from "effect";

export type DrizzleDatabase = DrizzleDB;

export class Database extends Context.Tag("Database")<
	Database,
	DrizzleDatabase
>() {
	static Live = (database: DrizzleDatabase) => Layer.succeed(this, database);
}

/**
 * Access the database within an Effect context.
 * Use Effect.tryPromise inside fn to handle async operations with proper error types.
 */
export const withDatabase = <A, E>(
	fn: (db: DrizzleDatabase) => Effect.Effect<A, E, never>
): Effect.Effect<A, E, Database> => Effect.flatMap(Database, fn);
