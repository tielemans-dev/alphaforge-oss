import { Data } from "effect";

export class PaymentError extends Data.TaggedError("PaymentError")<{
	readonly message: string;
	readonly code?: string;
	readonly cause?: unknown;
}> {}

export class SubscriptionError extends Data.TaggedError("SubscriptionError")<{
	readonly message: string;
	readonly subscriptionId?: string;
}> {}
