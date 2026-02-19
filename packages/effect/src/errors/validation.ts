import { Data } from "effect";

/**
 * Error for validation failures.
 * Use when input data doesn't meet requirements.
 */
export class ValidationError extends Data.TaggedError("ValidationError")<{
	readonly field: string;
	readonly message: string;
	readonly value?: unknown;
}> {}
