# Open-Core Model

This repo is the public OSS core of AlphaForge.

## Public (this repo)

- strategy/backtest core product logic
- database schema and migrations
- API surface and self-host app (`apps/web-oss`)
- auth core (without hosted billing plugins)

## Private (separate repo)

- hosted billing implementation
- subscription/entitlement enforcement
- tenant/admin operations tooling
- internal observability and support workflows

## Recommended Deployment Domains

- Marketing site: `alphaforge.com`
- Application: `app.alphaforge.com`

This keeps auth cookies, app routing, and user expectations cleanly separated from marketing content.

## Release Flow

1. OSS repo publishes/version-tags core packages.
2. Private hosted repo consumes pinned OSS versions.
3. Hosted deploy pipeline runs from private repo only.
