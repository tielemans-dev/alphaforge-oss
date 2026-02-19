import { DatabaseError, Effect, withDatabase } from "@alphaforge/effect";
import { z } from "zod";
import { effectProcedure, router, runEffect } from "../index";

export const marketDataRouter = router({
	/** Get OHLCV candles for a symbol */
	candles: effectProcedure
		.input(
			z.object({
				symbol: z.string(),
				timeframe: z.string().default("1d"),
				startDate: z.string().datetime().optional(),
				endDate: z.string().datetime().optional(),
				limit: z.number().int().positive().max(1000).default(100),
			})
		)
		.query(({ ctx, input }) => {
			return runEffect(
				Effect.gen(function* () {
					return yield* withDatabase((db) =>
						Effect.tryPromise({
							try: () =>
								db.query.marketData.findMany({
									where: (m, { eq, and, gte, lte }) => {
										const conditions = [
											eq(m.symbol, input.symbol),
											eq(m.timeframe, input.timeframe),
										];
										if (input.startDate) {
											conditions.push(
												gte(m.timestamp, new Date(input.startDate))
											);
										}
										if (input.endDate) {
											conditions.push(
												lte(m.timestamp, new Date(input.endDate))
											);
										}
										return and(...conditions);
									},
									orderBy: (m, { asc }) => [asc(m.timestamp)],
									limit: input.limit,
								}),
							catch: (error) =>
								new DatabaseError({
									message: "Failed to fetch market data",
									cause: error,
								}),
						})
					);
				}),
				ctx.layer
			);
		}),

	/** List available symbols in the database */
	symbols: effectProcedure.query(({ ctx }) => {
		return runEffect(
			Effect.gen(function* () {
				// TODO: This is a placeholder — in production you'd do a DISTINCT query
				return yield* withDatabase((db) =>
					Effect.tryPromise({
						try: async () => {
							const results = await db.query.marketData.findMany({
								columns: {
									symbol: true,
									timeframe: true,
								},
								limit: 100,
							});
							// Deduplicate
							const seen = new Set<string>();
							return results.filter((r) => {
								const key = `${r.symbol}:${r.timeframe}`;
								if (seen.has(key)) {
								return false;
							}
								seen.add(key);
								return true;
							});
						},
						catch: (error) =>
							new DatabaseError({
								message: "Failed to fetch symbols",
								cause: error,
							}),
					})
				);
			}),
			ctx.layer
		);
	}),
});
