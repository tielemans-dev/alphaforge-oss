---
paths:
  - "packages/db/**"
---

# Database (Drizzle + SQLite/D1)

## Schema Conventions

- Use `sqliteTable`, `text`, `integer` from `drizzle-orm/sqlite-core`
- Use `text("id").primaryKey()` for IDs
- Use `integer("col", { mode: "timestamp_ms" })` for timestamps
- Use `integer("col", { mode: "boolean" })` for booleans
- Always add `createdAt` and `updatedAt` columns
- Add indexes on foreign keys and frequently queried columns
- Auth-related tables are managed by Better-Auth -- don't modify directly

## Migration Workflow

1. Define/modify schema in `packages/db/src/schema/`
2. Export from `packages/db/src/schema/index.ts`
3. Run `bun run db:generate` to create migration files
4. Run `bun run db:push` to apply to database

## Example Schema

```typescript
import { sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth";

export const posts = sqliteTable(
  "posts",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    createdAt: integer("created_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .notNull(),
    updatedAt: integer("updated_at", { mode: "timestamp_ms" })
      .default(sql`(cast(unixepoch('subsecond') * 1000 as integer))`)
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("posts_user_id_idx").on(table.userId)]
);
```
