import { env } from "cloudflare:workers";
import type { AuthEnv } from "@alphaforge/auth";
import { createAuth } from "@alphaforge/auth";
import { createDatabase } from "@alphaforge/db";

export function getAuthEnv(): AuthEnv {
	return {
		CORS_ORIGIN: env.CORS_ORIGIN,
		BETTER_AUTH_SECRET: env.BETTER_AUTH_SECRET,
		BETTER_AUTH_URL: env.BETTER_AUTH_URL,
	};
}

export function createRequestServices() {
	const db = createDatabase(env.DB);
	const auth = createAuth(db, getAuthEnv());
	return { db, auth };
}
