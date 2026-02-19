import { Data } from "effect";

export class UnauthorizedError extends Data.TaggedError("UnauthorizedError")<{
	readonly message: string;
}> {}

export class SessionExpiredError extends Data.TaggedError(
	"SessionExpiredError"
)<{
	readonly userId?: string;
}> {
	get message() {
		return "Session has expired";
	}
}
