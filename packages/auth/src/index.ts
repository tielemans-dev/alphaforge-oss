import type { Database } from "@alphaforge/db";
// biome-ignore lint/performance/noNamespaceImport: drizzle adapter requires namespace import for schema
import * as schema from "@alphaforge/db/schema/auth";
import { betterAuth, type BetterAuthPlugin } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { tanstackStartCookies } from "better-auth/tanstack-start";

export interface AuthEnv {
	CORS_ORIGIN: string;
	BETTER_AUTH_SECRET: string;
	BETTER_AUTH_URL: string;
}

export interface CreateAuthOptions {
	plugins?: BetterAuthPlugin[];
}

/**
 * Creates an auth instance with the given database and environment.
 * Pass a database created from a D1 binding and env from cloudflare:workers.
 */
export function createAuth(
	database: Database,
	authEnv: AuthEnv,
	options: CreateAuthOptions = {}
) {
	return betterAuth({
		database: drizzleAdapter(database, {
			provider: "sqlite",
			schema,
		}),
		trustedOrigins: [authEnv.CORS_ORIGIN],
		emailAndPassword: {
			enabled: true,
		},
		plugins: [
			...(options.plugins ?? []),
			tanstackStartCookies(),
		],
	});
}

export type Auth = ReturnType<typeof createAuth>;
