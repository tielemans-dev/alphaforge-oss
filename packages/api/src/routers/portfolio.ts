import { DatabaseError, Effect, withDatabase } from "@alphaforge/effect";
import { effectProcedure, router, runEffect } from "../index";

export const portfolioRouter = router({
	/** Get the current user's portfolio with positions */
	get: effectProcedure.query(({ ctx }) => {
		return runEffect(
			Effect.gen(function* () {
				const result = yield* withDatabase((db) =>
					Effect.tryPromise({
						try: () =>
							db.query.portfolio.findFirst({
								where: (p, { eq }) => eq(p.userId, ctx.session.user.id),
								with: {
									positions: true,
								},
							}),
						catch: (error) =>
							new DatabaseError({
								message: "Failed to fetch portfolio",
								cause: error,
							}),
					})
				);

				if (!result) {
					// Return a default empty portfolio structure
					return {
						id: null,
						userId: ctx.session.user.id,
						cash: 100_000,
						totalValue: 100_000,
						positions: [],
						metadata: null,
					};
				}

				return result;
			}),
			ctx.layer
		);
	}),

	/** Get trade history for the current user */
	trades: effectProcedure.query(({ ctx }) => {
		return runEffect(
			Effect.gen(function* () {
				return yield* withDatabase((db) =>
					Effect.tryPromise({
						try: () =>
							db.query.trade.findMany({
								where: (t, { eq }) => eq(t.userId, ctx.session.user.id),
								with: {
									strategy: true,
								},
								orderBy: (t, { desc }) => [desc(t.executedAt)],
								limit: 100,
							}),
						catch: (error) =>
							new DatabaseError({
								message: "Failed to fetch trades",
								cause: error,
							}),
					})
				);
			}),
			ctx.layer
		);
	}),
});
