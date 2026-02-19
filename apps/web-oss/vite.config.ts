import { sentryVitePlugin } from "@sentry/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import alchemy from "alchemy/cloudflare/tanstack-start";
import { config } from "dotenv";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

// Load env vars for the vite config and workers
config({ path: ".env" });

const isProduction = process.env.NODE_ENV === "production";

export default defineConfig({
	plugins: [
		tsconfigPaths(),
		tailwindcss(),
		tanstackStart(),
		viteReact(),
		alchemy(),
		...(isProduction &&
		process.env.SENTRY_AUTH_TOKEN &&
		process.env.SENTRY_ORG &&
		process.env.SENTRY_PROJECT
			? [
					sentryVitePlugin({
						org: process.env.SENTRY_ORG,
						project: process.env.SENTRY_PROJECT,
						authToken: process.env.SENTRY_AUTH_TOKEN,
						sourcemaps: {
							filesToDeleteAfterUpload: ["**/*.map"],
						},
					}),
				]
			: []),
	],
	server: {
		port: 3001,
	},
	build: {
		sourcemap: isProduction ? "hidden" : true,
	},
});
