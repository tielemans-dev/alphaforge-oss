import {
	DatabaseError,
	Effect,
	NotFoundError,
	withDatabase,
} from "@alphaforge/effect";
import { z } from "zod";
import { effectProcedure, router, runEffect } from "../index";

const strategyTypeSchema = z.enum(["algorithmic", "llm", "hybrid"]);

export const strategiesRouter = router({
	/** List all strategies for the current user */
	list: effectProcedure.query(({ ctx }) => {
		return runEffect(
			Effect.gen(function* () {
				return yield* withDatabase((db) =>
					Effect.tryPromise({
						try: () =>
							db.query.strategy.findMany({
								where: (s, { eq }) => eq(s.userId, ctx.session.user.id),
								orderBy: (s, { desc }) => [desc(s.updatedAt)],
							}),
						catch: (error) =>
							new DatabaseError({
								message: "Failed to list strategies",
								cause: error,
							}),
					})
				);
			}),
			ctx.layer
		);
	}),

	/** Get a single strategy by ID */
	get: effectProcedure
		.input(z.object({ id: z.string() }))
		.query(({ ctx, input }) => {
			return runEffect(
				Effect.gen(function* () {
					const result = yield* withDatabase((db) =>
						Effect.tryPromise({
							try: () =>
								db.query.strategy.findFirst({
									where: (s, { eq, and }) =>
										and(eq(s.id, input.id), eq(s.userId, ctx.session.user.id)),
									with: {
										backtests: {
											orderBy: (b, { desc }) => [desc(b.createdAt)],
											limit: 5,
										},
									},
								}),
							catch: (error) =>
								new DatabaseError({
									message: "Failed to fetch strategy",
									cause: error,
								}),
						})
					);

					if (!result) {
						return yield* Effect.fail(
							new NotFoundError({ entity: "Strategy", id: input.id })
						);
					}

					return result;
				}),
				ctx.layer
			);
		}),

	/** Create a new strategy */
	create: effectProcedure
		.input(
			z.object({
				name: z.string().min(1).max(255),
				description: z.string().optional(),
				type: strategyTypeSchema,
				config: z.string().default("{}"),
				code: z.string().optional(),
				prompt: z.string().optional(),
				symbols: z.string().default(""),
				timeframe: z.string().default("1d"),
			})
		)
		.mutation(({ ctx, input }) => {
			return runEffect(
				Effect.gen(function* () {
					const id = crypto.randomUUID();
					yield* withDatabase((db) =>
						Effect.tryPromise({
							try: () =>
								db.insert(db._.fullSchema.strategy).values({
									id,
									userId: ctx.session.user.id,
									...input,
								}),
							catch: (error) =>
								new DatabaseError({
									message: "Failed to create strategy",
									cause: error,
								}),
						})
					);
					return { id };
				}),
				ctx.layer
			);
		}),

	/** Update a strategy */
	update: effectProcedure
		.input(
			z.object({
				id: z.string(),
				name: z.string().min(1).max(255).optional(),
				description: z.string().optional(),
				type: strategyTypeSchema.optional(),
				config: z.string().optional(),
				code: z.string().optional(),
				prompt: z.string().optional(),
				symbols: z.string().optional(),
				timeframe: z.string().optional(),
				isActive: z.boolean().optional(),
			})
		)
		.mutation(({ ctx, input }) => {
			return runEffect(
				Effect.gen(function* () {
					const { id, ...updates } = input;
					yield* withDatabase((db) =>
						Effect.tryPromise({
							try: () =>
								db.update(db._.fullSchema.strategy).set(updates).where(
									// @ts-expect-error -- drizzle types
									db._.fullSchema.strategy.id.eq(id)
								),
							catch: (error) =>
								new DatabaseError({
									message: "Failed to update strategy",
									cause: error,
								}),
						})
					);
					return { id };
				}),
				ctx.layer
			);
		}),

	/** Delete a strategy */
	delete: effectProcedure
		.input(z.object({ id: z.string() }))
		.mutation(({ ctx, input }) => {
			return runEffect(
				Effect.gen(function* () {
					yield* withDatabase((db) =>
						Effect.tryPromise({
							try: () =>
								db.delete(db._.fullSchema.strategy).where(
									// @ts-expect-error -- drizzle types
									db._.fullSchema.strategy.id.eq(input.id)
								),
							catch: (error) =>
								new DatabaseError({
									message: "Failed to delete strategy",
									cause: error,
								}),
						})
					);
					return { success: true };
				}),
				ctx.layer
			);
		}),
});
