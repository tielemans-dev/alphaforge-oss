import { createMiddleware } from "@tanstack/react-start";

import { createRequestServices } from "@/lib/server-utils";

export const authMiddleware = createMiddleware().server(
	async ({ next, request }) => {
		const { db, auth } = createRequestServices();
		const session = await auth.api.getSession({
			headers: request.headers,
		});
		return next({
			context: { session, db, auth },
		});
	}
);
