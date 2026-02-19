---
paths:
  - "packages/infra/**"
---

# Cloudflare Deployment (Alchemy)

## Infrastructure

Defined in `packages/infra/alchemy.run.ts`:
- D1 database binding
- Environment secrets via `alchemy.secret.env`
- TanStack Start adapter for Workers

## Deployment

```bash
bun run deploy
```

Alchemy handles build + D1 migrations + Worker deployment in one step.

## Adding Bindings

For public values:
```typescript
VAR_NAME: alchemy.env.VAR_NAME!,
```

For secrets:
```typescript
VAR_NAME: alchemy.secret.env.VAR_NAME!,
```

## CI/CD

Deployment is automated via GitHub Actions (`.github/workflows/deploy.yml`).
Secrets and variables are configured in GitHub Settings > Secrets and variables > Actions.
