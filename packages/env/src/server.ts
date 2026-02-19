import { createEnv } from "@t3-oss/env-core";
import { config } from "dotenv";
import { z } from "zod";

// Load .env from multiple possible locations in monorepo
config({ path: ".env" });
config({ path: "../../.env" });
config({ path: "../../apps/web-oss/.env" });

export const env = createEnv({
	server: {
		DATABASE_FILE: z.string().default("local.db"),
		BETTER_AUTH_SECRET: z.string().min(32),
		BETTER_AUTH_URL: z.url(),
		CORS_ORIGIN: z.url(),
		NODE_ENV: z
			.enum(["development", "production", "test"])
			.default("development"),
		// PostHog
		POSTHOG_API_KEY: z.string().min(1).optional(),
		POSTHOG_HOST: z.url().default("https://eu.i.posthog.com"),
		// Sentry
		SENTRY_DSN: z.string().url().optional(),
		SENTRY_AUTH_TOKEN: z.string().min(1).optional(),
		SENTRY_ORG: z.string().min(1).optional(),
		SENTRY_PROJECT: z.string().min(1).optional(),
	},
	runtimeEnv: process.env,
	emptyStringAsUndefined: true,
});
