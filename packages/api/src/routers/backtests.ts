import {
	DatabaseError,
	Effect,
	NotFoundError,
	withDatabase,
} from "@alphaforge/effect";
import { z } from "zod";
import { effectProcedure, router, runEffect } from "../index";

export const backtestsRouter = router({
	/** List backtests for a strategy or all backtests for the user */
	list: effectProcedure
		.input(
			z
				.object({
					strategyId: z.string().optional(),
				})
				.optional()
		)
		.query(({ ctx, input }) => {
			return runEffect(
				Effect.gen(function* () {
					return yield* withDatabase((db) =>
						Effect.tryPromise({
							try: () =>
								db.query.backtest.findMany({
									where: (b, { eq, and }) => {
										const conditions = [eq(b.userId, ctx.session.user.id)];
										if (input?.strategyId) {
											conditions.push(eq(b.strategyId, input.strategyId));
										}
										return and(...conditions);
									},
									with: {
										strategy: true,
									},
									orderBy: (b, { desc }) => [desc(b.createdAt)],
								}),
							catch: (error) =>
								new DatabaseError({
									message: "Failed to list backtests",
									cause: error,
								}),
						})
					);
				}),
				ctx.layer
			);
		}),

	/** Get a single backtest with its trades */
	get: effectProcedure
		.input(z.object({ id: z.string() }))
		.query(({ ctx, input }) => {
			return runEffect(
				Effect.gen(function* () {
					const result = yield* withDatabase((db) =>
						Effect.tryPromise({
							try: () =>
								db.query.backtest.findFirst({
									where: (b, { eq, and }) =>
										and(eq(b.id, input.id), eq(b.userId, ctx.session.user.id)),
									with: {
										strategy: true,
										trades: {
											orderBy: (t, { asc }) => [asc(t.executedAt)],
										},
									},
								}),
							catch: (error) =>
								new DatabaseError({
									message: "Failed to fetch backtest",
									cause: error,
								}),
						})
					);

					if (!result) {
						return yield* Effect.fail(
							new NotFoundError({ entity: "Backtest", id: input.id })
						);
					}

					return result;
				}),
				ctx.layer
			);
		}),

	/** Create/start a new backtest */
	create: effectProcedure
		.input(
			z.object({
				strategyId: z.string(),
				symbol: z.string(),
				startDate: z.string().datetime(),
				endDate: z.string().datetime(),
				initialCapital: z.number().positive().default(10_000),
			})
		)
		.mutation(({ ctx, input }) => {
			return runEffect(
				Effect.gen(function* () {
					const id = crypto.randomUUID();
					yield* withDatabase((db) =>
						Effect.tryPromise({
							try: () =>
								db.insert(db._.fullSchema.backtest).values({
									id,
									strategyId: input.strategyId,
									userId: ctx.session.user.id,
									symbol: input.symbol,
									startDate: new Date(input.startDate),
									endDate: new Date(input.endDate),
									initialCapital: input.initialCapital,
									status: "pending",
								}),
							catch: (error) =>
								new DatabaseError({
									message: "Failed to create backtest",
									cause: error,
								}),
						})
					);
					// TODO: Queue backtest execution
					return { id };
				}),
				ctx.layer
			);
		}),
});
