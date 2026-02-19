import type { DrizzleD1Database } from "drizzle-orm/d1";
import { drizzle } from "drizzle-orm/d1";
// biome-ignore lint/performance/noNamespaceImport: drizzle requires namespace import for schema
import * as schema from "./schema";

export type Database = DrizzleD1Database<typeof schema>;

/**
 * Creates a database instance from a D1 binding.
 * The D1 binding is provided by Cloudflare Workers environment.
 */
export function createDatabase(d1Binding: D1Database): Database {
	return drizzle(d1Binding, { schema });
}
