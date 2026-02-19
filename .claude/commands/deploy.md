---
description: Deploy the application to Cloudflare Workers
allowed-tools: Bash(bun run *), Bash(git status*), Bash(git log*)
---

Deploy the application to Cloudflare Workers.

## Steps

1. Check for uncommitted changes with `git status`. Warn if there are uncommitted changes.

2. Run `bun run deploy` from the project root.

3. Report the deployment URL from the output.

4. If deployment fails, check:
   - Environment variables are set (especially `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`)
   - The build succeeds locally with `bun run build`
   - Alchemy state in `.alchemy/` is not corrupted
