import type { Auth as BetterAuth } from "@alphaforge/auth";
import type { Database as DrizzleDatabase } from "@alphaforge/db";
import { Layer } from "effect";
import { Auth, Database } from "../services";

/**
 * Creates the database layer from a D1-backed database instance.
 */
export const createDatabaseLive = (db: DrizzleDatabase) => Database.Live(db);

/**
 * Creates the auth layer from a BetterAuth instance.
 */
export const createAuthLive = (auth: BetterAuth) => Auth.Live(auth);

/**
 * Creates the full app layer with database and auth.
 */
export const createAppLive = (db: DrizzleDatabase, auth: BetterAuth) =>
	Layer.mergeAll(createDatabaseLive(db), createAuthLive(auth));
