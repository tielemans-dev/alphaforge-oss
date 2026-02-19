import { Data } from "effect";

export class DatabaseError extends Data.TaggedError("DatabaseError")<{
	readonly message: string;
	readonly cause?: unknown;
}> {}

export class NotFoundError extends Data.TaggedError("NotFoundError")<{
	readonly entity: string;
	readonly id?: string;
}> {
	get message() {
		return this.id
			? `${this.entity} with id "${this.id}" not found`
			: `${this.entity} not found`;
	}
}
