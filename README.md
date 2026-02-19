# ⚡ AlphaForge (OSS)

A quant trading platform for building, backtesting, and comparing trading strategies using algorithms, LLMs, or hybrid approaches.

This repository is the open-source, self-hostable core.

## Vision

AlphaForge lets you:

1. Build strategies using three approaches:
- Algorithmic (RSI, MACD, moving averages, mean reversion, momentum)
- LLM-based (market data + news -> buy/sell/hold signals)
- Hybrid (algorithmic signals filtered/confirmed by an LLM)
2. Backtest against historical OHLCV market data with realistic slippage and commission models.
3. Paper trade with simulated execution, position tracking, and portfolio management.
4. Compare strategies side-by-side: P&L, Sharpe ratio, max drawdown, win rate.

## Repo Scope

Included here:
- `apps/web-oss`: self-hostable app profile
- `packages/api`, `packages/db`, `packages/auth`, `packages/env`, `packages/effect`, `packages/infra`

Not included here:
- hosted SaaS billing and subscription enforcement code
- internal ops/admin tooling

## Tech Stack

- TanStack Start
- tRPC
- Drizzle (SQLite/D1)
- Better-Auth
- Effect-TS
- TailwindCSS + shadcn/ui
- Turborepo
- Cloudflare Workers (Alchemy)

## Quick Start

1. Install dependencies

```bash
bun install
```

2. Configure environment

```bash
cp .env.example .env
```

3. Push database schema

```bash
bun run db:push
```

4. Start dev server

```bash
bun run dev
```

Open http://localhost:3001

## Useful Commands

```bash
bun run dev:web
bun run build:web
bun run check-types
bun run deploy
```

## Environment Variables

See `.env.example`.

## License

MIT
