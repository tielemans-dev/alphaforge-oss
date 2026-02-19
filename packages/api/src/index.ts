import {
	createAppLive,
	type DatabaseError,
	type NotFoundError,
	type PaymentError,
	type SessionExpiredError,
	type SubscriptionError,
	type UnauthorizedError,
	type ValidationError,
} from "@alphaforge/effect";
import { initTRPC, TRPCError } from "@trpc/server";
import { Cause, Effect, type Layer } from "effect";

import type { Context } from "./context";

export const t = initTRPC.context<Context>().create();

export const router = t.router;

export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
	if (!ctx.session) {
		throw new TRPCError({
			code: "UNAUTHORIZED",
			message: "Authentication required",
			cause: "No session",
		});
	}
	return next({
		ctx: {
			...ctx,
			session: ctx.session,
		},
	});
});

/** Type alias for the app layer created per-request */
export type AppLayer = ReturnType<typeof createAppLive>;

/** tRPC procedure with Effect layer in context */
export const effectProcedure = protectedProcedure.use(({ ctx, next }) => {
	return next({
		ctx: {
			...ctx,
			layer: createAppLive(ctx.db, ctx.auth),
		},
	});
});

export type AppError =
	| DatabaseError
	| NotFoundError
	| UnauthorizedError
	| SessionExpiredError
	| PaymentError
	| SubscriptionError
	| ValidationError;

function mapErrorToTRPC(error: AppError): TRPCError {
	switch (error._tag) {
		case "NotFoundError":
			return new TRPCError({
				code: "NOT_FOUND",
				message: error.message,
			});
		case "UnauthorizedError":
		case "SessionExpiredError":
			return new TRPCError({
				code: "UNAUTHORIZED",
				message: error.message,
			});
		case "DatabaseError":
			return new TRPCError({
				code: "INTERNAL_SERVER_ERROR",
				message: error.message,
				cause: error.cause,
			});
		case "PaymentError":
		case "SubscriptionError":
			return new TRPCError({
				code: "BAD_REQUEST",
				message: error.message,
			});
		case "ValidationError":
			return new TRPCError({
				code: "BAD_REQUEST",
				message: `${error.field}: ${error.message}`,
			});
		default:
			return new TRPCError({
				code: "INTERNAL_SERVER_ERROR",
				message: "An unexpected error occurred",
			});
	}
}

/**
 * Runs an Effect and converts errors to tRPC errors.
 * Accepts a layer parameter to provide dependencies per-request.
 */
export async function runEffect<A, R>(
	effect: Effect.Effect<A, AppError, R>,
	layer: Layer.Layer<R, never, never>
): Promise<A> {
	const runnable = Effect.provide(effect, layer);
	const result = await Effect.runPromiseExit(runnable);

	if (result._tag === "Success") {
		return result.value;
	}

	const failure = result.cause;

	// Extract the error from the Cause
	if (Cause.isFailType(failure)) {
		const error = failure.error;
		if (error && typeof error === "object" && "_tag" in error) {
			throw mapErrorToTRPC(error as AppError);
		}
	}

	// Handle defects (unexpected errors)
	if (Cause.isDieType(failure)) {
		throw new TRPCError({
			code: "INTERNAL_SERVER_ERROR",
			message: "An unexpected error occurred",
			cause: failure.defect,
		});
	}

	throw new TRPCError({
		code: "INTERNAL_SERVER_ERROR",
		message: "An unexpected error occurred",
	});
}
