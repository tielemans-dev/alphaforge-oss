import type { Auth } from "@alphaforge/auth";
import type { Database } from "@alphaforge/db";

export interface ContextParams {
	req: Request;
	db: Database;
	auth: Auth;
}

export async function createContext({ req, db, auth }: ContextParams) {
	const session = await auth.api.getSession({
		headers: req.headers,
	});
	return {
		session,
		db,
		auth,
	};
}

export type Context = Awaited<ReturnType<typeof createContext>>;
