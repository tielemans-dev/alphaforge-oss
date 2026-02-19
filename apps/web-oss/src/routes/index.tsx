import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/")({
	component: HomeComponent,
});

function HomeComponent() {
	const trpc = useTRPC();
	const healthCheck = useQuery(trpc.healthCheck.queryOptions());

	return (
		<div className="container mx-auto max-w-5xl px-4 py-8">
			{/* Hero */}
			<div className="mb-12 text-center">
				<h1 className="mb-4 font-bold text-4xl tracking-tight">
					⚡ AlphaForge
				</h1>
				<p className="mx-auto max-w-2xl text-lg text-muted-foreground">
					Build, backtest, and compare trading strategies using algorithms,
					LLMs, or hybrid approaches. Start with paper trading, graduate to real
					markets.
				</p>
				<div className="mt-6 flex justify-center gap-4">
					<Link to="/dashboard">
						<Button size="lg">Go to Dashboard</Button>
					</Link>
					<Link to="/strategies">
						<Button size="lg" variant="outline">
							Build a Strategy
						</Button>
					</Link>
				</div>
			</div>

			{/* Feature cards */}
			<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							🧠 Strategy Engine
						</CardTitle>
						<CardDescription>
							Plug-in system for multiple strategy types
						</CardDescription>
					</CardHeader>
					<CardContent className="text-muted-foreground text-sm">
						<ul className="list-inside list-disc space-y-1">
							<li>Algorithmic (RSI, MACD, momentum)</li>
							<li>LLM-based (market data + news → signals)</li>
							<li>Hybrid (algo + LLM confirmation)</li>
						</ul>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							📊 Backtesting
						</CardTitle>
						<CardDescription>
							Test strategies against historical data
						</CardDescription>
					</CardHeader>
					<CardContent className="text-muted-foreground text-sm">
						<ul className="list-inside list-disc space-y-1">
							<li>Real OHLCV market data</li>
							<li>Slippage & commission models</li>
							<li>Detailed performance metrics</li>
						</ul>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							📈 Paper Trading
						</CardTitle>
						<CardDescription>
							Realistic simulation without real money
						</CardDescription>
					</CardHeader>
					<CardContent className="text-muted-foreground text-sm">
						<ul className="list-inside list-disc space-y-1">
							<li>Portfolio & position tracking</li>
							<li>P&L, Sharpe ratio, drawdown</li>
							<li>Full trade log</li>
						</ul>
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							🔬 Strategy Comparison
						</CardTitle>
						<CardDescription>A/B test strategies side by side</CardDescription>
					</CardHeader>
					<CardContent className="text-muted-foreground text-sm">
						Compare performance, risk metrics, and trade patterns across
						different strategies to find what works best.
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							🏗️ Built for Speed
						</CardTitle>
						<CardDescription>Modern edge-first architecture</CardDescription>
					</CardHeader>
					<CardContent className="text-muted-foreground text-sm">
						TypeScript monorepo, TanStack Start, Cloudflare Workers, D1
						database. Fast everywhere.
					</CardContent>
				</Card>

				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							🔒 Auth & Payments
						</CardTitle>
						<CardDescription>Ready for monetization</CardDescription>
					</CardHeader>
					<CardContent className="text-muted-foreground text-sm">
						Better-Auth with social logins, Polar.sh payments integration. Ship
						a paid product from day one.
					</CardContent>
				</Card>
			</div>

			{/* API status */}
			<div className="mt-8 text-center">
				<div className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm">
					<div
						className={`h-2 w-2 rounded-full ${healthCheck.data ? "bg-green-500" : healthCheck.isError ? "bg-red-500" : "bg-yellow-500"}`}
					/>
					<span className="text-muted-foreground">
						API:{" "}
						{healthCheck.isLoading
							? "Connecting..."
							: healthCheck.isError
								? "Error"
								: "Connected"}
					</span>
				</div>
			</div>
		</div>
	);
}
