import { createFileRoute } from "@tanstack/react-router";
import { createRequestServices } from "@/lib/server-utils";

export const Route = createFileRoute("/api/auth/$")({
	server: {
		handlers: {
			GET: ({ request }) => {
				const { auth } = createRequestServices();
				return auth.handler(request);
			},
			POST: ({ request }) => {
				const { auth } = createRequestServices();
				return auth.handler(request);
			},
		},
	},
});
