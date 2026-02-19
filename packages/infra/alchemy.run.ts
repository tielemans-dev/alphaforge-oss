import alchemy from "alchemy";
import { D1Database, TanStackStart } from "alchemy/cloudflare";
import { config } from "dotenv";

config({ path: "./.env" });
config({ path: "../../.env" });
config({ path: "../../apps/web-oss/.env" });

const app = await alchemy("alphaforge");

// Create D1 database with migrations
const d1 = await D1Database("alphaforge-db", {
	migrationsDir: "../../packages/db/src/migrations",
});

export const web = await TanStackStart("web-oss", {
	cwd: "../../apps/web-oss",
	bindings: {
		DB: d1,
		CORS_ORIGIN: process.env.CORS_ORIGIN ?? "http://localhost:3001",
		BETTER_AUTH_SECRET:
			process.env.BETTER_AUTH_SECRET ?? "dev-secret-change-me",
		BETTER_AUTH_URL: process.env.BETTER_AUTH_URL ?? "http://localhost:3001",
		// PostHog (optional for dev)
		...(process.env.POSTHOG_API_KEY && {
			POSTHOG_API_KEY: process.env.POSTHOG_API_KEY,
		}),
		...(process.env.POSTHOG_HOST && { POSTHOG_HOST: process.env.POSTHOG_HOST }),
		// Sentry (optional for dev)
		...(process.env.SENTRY_DSN && { SENTRY_DSN: process.env.SENTRY_DSN }),
	},
});

console.log(`Web (oss) -> ${web.url}`);

await app.finalize();
