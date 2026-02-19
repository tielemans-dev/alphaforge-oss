/**
 * Type declarations for Cloudflare Workers environment bindings.
 * These are provided by the alchemy infrastructure via wrangler.
 */

// Extend the Cloudflare.Env interface with our bindings
declare namespace Cloudflare {
	interface Env {
		DB: D1Database;
		CORS_ORIGIN: string;
		BETTER_AUTH_SECRET: string;
		BETTER_AUTH_URL: string;
		POSTHOG_API_KEY?: string;
		POSTHOG_HOST?: string;
		SENTRY_DSN?: string;
	}
}

// Re-export env with correct type for cloudflare:workers module
declare module "cloudflare:workers" {
	const env: Cloudflare.Env;
}
