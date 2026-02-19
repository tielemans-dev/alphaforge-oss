import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
	clientPrefix: "VITE_",
	client: {
		VITE_POSTHOG_KEY: z.string().min(1).optional(),
		VITE_POSTHOG_HOST: z.url().default("https://eu.i.posthog.com"),
		VITE_SENTRY_DSN: z.string().url().optional(),
		VITE_SENTRY_ENVIRONMENT: z
			.enum(["development", "staging", "production"])
			.default("development"),
		VITE_SENTRY_RELEASE: z.string().optional(),
	},
	runtimeEnv: (import.meta as any).env,
	emptyStringAsUndefined: true,
});
