import { Effect, Schedule } from "effect";
import { DatabaseError } from "./errors/database";

/**
 * Retry an effect with exponential backoff.
 * Useful for transient failures like network issues.
 */
export const withRetry = <A, E, R>(
	effect: Effect.Effect<A, E, R>,
	options: { times: number; baseDelayMs?: number }
): Effect.Effect<A, E, R> =>
	Effect.retry(effect, {
		times: options.times,
		schedule: Schedule.exponential(options.baseDelayMs ?? 100),
	});

/**
 * Add a timeout to an effect.
 * Returns null if the effect times out.
 */
export const withTimeout = <A, E, R>(
	effect: Effect.Effect<A, E, R>,
	durationMs: number
): Effect.Effect<A | null, E, R> =>
	Effect.timeoutTo(effect, {
		duration: durationMs,
		onSuccess: (a) => a as A | null,
		onTimeout: () => null,
	});

/**
 * Add a timeout that fails with an error instead of returning null.
 */
export const withTimeoutFail = <A, E, R, E2>(
	effect: Effect.Effect<A, E, R>,
	durationMs: number,
	onTimeout: () => E2
): Effect.Effect<A, E | E2, R> =>
	Effect.timeoutFail(effect, {
		duration: durationMs,
		onTimeout,
	});

/**
 * Wrap a promise-returning function with Effect error handling.
 * Converts unknown exceptions to DatabaseError by default.
 */
export const tryDatabaseOperation = <A>(
	operation: () => Promise<A>,
	errorMessage = "Database operation failed"
): Effect.Effect<A, DatabaseError, never> =>
	Effect.tryPromise({
		try: operation,
		catch: (error) =>
			new DatabaseError({
				message: errorMessage,
				cause: error,
			}),
	});

/**
 * Wrap a promise with a custom error type.
 */
export const tryPromiseWithError = <A, E>(
	operation: () => Promise<A>,
	mapError: (error: unknown) => E
): Effect.Effect<A, E, never> =>
	Effect.tryPromise({
		try: operation,
		catch: mapError,
	});

/**
 * Execute an effect and return null on any failure.
 * Useful for optional operations that shouldn't block the main flow.
 */
export const orNull = <A, E, R>(
	effect: Effect.Effect<A, E, R>
): Effect.Effect<A | null, never, R> =>
	Effect.catchAll(effect, () => Effect.succeed(null));

/**
 * Execute an effect and return a default value on failure.
 */
export const orDefault = <A, E, R>(
	effect: Effect.Effect<A, E, R>,
	defaultValue: A
): Effect.Effect<A, never, R> =>
	Effect.catchAll(effect, () => Effect.succeed(defaultValue));

/**
 * Log an error and re-throw it.
 * Useful for debugging while maintaining error propagation.
 */
export const tapError = <A, E, R>(
	effect: Effect.Effect<A, E, R>,
	logFn: (error: E) => void
): Effect.Effect<A, E, R> =>
	Effect.tapError(effect, (error) =>
		Effect.sync(() => {
			logFn(error);
		})
	);
