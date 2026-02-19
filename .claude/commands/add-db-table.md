---
description: Add a new database table with Drizzle schema
allowed-tools: Read, Write, Edit, Glob, Grep, Bash(bun run db:*)
argument-hint: [tableName]
---

Add a new database table named "$ARGUMENTS".

## Steps

1. Read `packages/db/src/schema/auth.ts` as reference for the project's Drizzle schema patterns.

2. Create the schema file at `packages/db/src/schema/$ARGUMENTS.ts`:

```typescript
import { relations, sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth";

export const $ARGUMENTS = sqliteTable(
  "$ARGUMENTS",
  {
    id: text("id").primaryKey(),
    // Text: text("column_name").notNull(),
    // Integer: integer("column_name").notNull(),
    // Boolean: integer("is_active", { mode: "boolean" }).default(false).notNull(),
    // Foreign key: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    // index("tablename_column_idx").on(table.columnName),
  ]
);
```

3. Export from `packages/db/src/schema/index.ts`:
   Add `export * from "./$ARGUMENTS";`

4. Important notes:
   - This project uses SQLite (D1) -- use `sqliteTable`, `text`, `integer` from `drizzle-orm/sqlite-core`
   - Use `text("id").primaryKey()` for IDs (generate with `crypto.randomUUID()`)
   - Use `integer("col", { mode: "timestamp_ms" })` for timestamps
   - Use `integer("col", { mode: "boolean" })` for booleans
   - Always add `createdAt` and `updatedAt` columns
   - Add indexes on foreign keys and frequently queried columns

5. After creating the schema, inform the user to run:
   - `bun run db:generate` to generate migrations
   - `bun run db:push` to apply to the database
