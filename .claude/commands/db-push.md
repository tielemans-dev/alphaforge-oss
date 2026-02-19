---
description: Generate and push database schema changes
allowed-tools: Bash(bun run db:*), Read, Glob
---

Generate and push database schema changes.

## Steps

1. Check what schema files exist in `packages/db/src/schema/`.

2. Run `bun run db:generate` to generate migration files from schema changes.

3. Run `bun run db:push` to apply migrations to the database.

4. If there are errors:
   - Check that all schema exports are correct in `packages/db/src/schema/index.ts`
   - Verify SQLite-compatible types are used (text, integer, real, blob)
   - Check for circular references in relations
