import {
	DatabaseError,
	Effect,
	NotFoundError,
	withDatabase,
} from "@alphaforge/effect";
import {
	effectProcedure,
	protectedProcedure,
	publicProcedure,
	router,
	runEffect,
} from "../index";
import { backtestsRouter } from "./backtests";
import { marketDataRouter } from "./market-data";
import { portfolioRouter } from "./portfolio";
import { strategiesRouter } from "./strategies";

export const appRouter = router({
	healthCheck: publicProcedure.query(() => {
		return "OK";
	}),

	privateData: protectedProcedure.query(({ ctx }) => {
		return {
			message: "This is private",
			user: ctx.session.user,
		};
	}),

	/** Get current user's profile */
	getProfile: effectProcedure.query(({ ctx }) => {
		return runEffect(
			Effect.gen(function* () {
				const userId = ctx.session.user.id;

				const result = yield* withDatabase((db) =>
					Effect.tryPromise({
						try: () =>
							db.query.user.findFirst({
								where: (user, { eq }) => eq(user.id, userId),
							}),
						catch: (error) =>
							new DatabaseError({
								message: "Failed to fetch profile",
								cause: error,
							}),
					})
				);

				if (!result) {
					return yield* Effect.fail(
						new NotFoundError({ entity: "User", id: userId })
					);
				}

				return {
					id: result.id,
					name: result.name,
					email: result.email,
					emailVerified: result.emailVerified,
					image: result.image,
					createdAt: result.createdAt,
				};
			}),
			ctx.layer
		);
	}),

	// Domain routers
	strategies: strategiesRouter,
	backtests: backtestsRouter,
	portfolio: portfolioRouter,
	marketData: marketDataRouter,
});

export type AppRouter = typeof appRouter;
