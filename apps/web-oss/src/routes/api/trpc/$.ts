import { createContext } from "@alphaforge/api/context";
import { appRouter } from "@alphaforge/api/routers/index";
import { createFileRoute } from "@tanstack/react-router";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";

import { createRequestServices } from "@/lib/server-utils";

function handler({ request }: { request: Request }) {
	const { db, auth } = createRequestServices();

	return fetchRequestHandler({
		req: request,
		router: appRouter,
		createContext: () => createContext({ req: request, db, auth }),
		endpoint: "/api/trpc",
	});
}

export const Route = createFileRoute("/api/trpc/$")({
	server: {
		handlers: {
			GET: handler,
			POST: handler,
		},
	},
});
