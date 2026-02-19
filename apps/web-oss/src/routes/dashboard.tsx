import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, redirect } from "@tanstack/react-router";

import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getUser } from "@/functions/get-user";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/dashboard")({
	component: DashboardPage,
	beforeLoad: async () => {
		try {
			const session = await getUser();
			return { session };
		} catch {
			return { session: null };
		}
	},
	loader: async ({ context }) => {
		if (!context.session) {
			throw redirect({ to: "/login" });
		}
	},
});

function DashboardPage() {
	const { session } = Route.useRouteContext();
	const trpc = useTRPC();

	const strategies = useQuery(trpc.strategies.list.queryOptions());
	const portfolio = useQuery(trpc.portfolio.get.queryOptions());
	const recentTrades = useQuery(trpc.portfolio.trades.queryOptions());
	const backtests = useQuery(trpc.backtests.list.queryOptions());

	return (
		<div className="container mx-auto max-w-6xl px-4 py-6">
			<div className="mb-6 flex items-center justify-between">
				<div>
					<h1 className="font-bold text-2xl">Dashboard</h1>
					<p className="text-muted-foreground text-sm">
						Welcome back, {session?.user.name ?? "Trader"}
					</p>
				</div>
				<Link to="/strategies">
					<Button>+ New Strategy</Button>
				</Link>
			</div>

			{/* Portfolio summary */}
			<div className="mb-6 grid gap-4 md:grid-cols-4">
				<Card>
					<CardHeader className="pb-2">
						<CardDescription>Portfolio Value</CardDescription>
					</CardHeader>
					<CardContent>
						{portfolio.isLoading ? (
							<Skeleton className="h-8 w-24" />
						) : (
							<p className="font-bold text-2xl">
								$
								{(portfolio.data?.totalValue ?? 0).toLocaleString("en-US", {
									minimumFractionDigits: 2,
								})}
							</p>
						)}
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="pb-2">
						<CardDescription>Cash Available</CardDescription>
					</CardHeader>
					<CardContent>
						{portfolio.isLoading ? (
							<Skeleton className="h-8 w-24" />
						) : (
							<p className="font-bold text-2xl">
								$
								{(portfolio.data?.cash ?? 0).toLocaleString("en-US", {
									minimumFractionDigits: 2,
								})}
							</p>
						)}
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="pb-2">
						<CardDescription>Active Strategies</CardDescription>
					</CardHeader>
					<CardContent>
						{strategies.isLoading ? (
							<Skeleton className="h-8 w-12" />
						) : (
							<p className="font-bold text-2xl">
								{strategies.data?.length ?? 0}
							</p>
						)}
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="pb-2">
						<CardDescription>Open Positions</CardDescription>
					</CardHeader>
					<CardContent>
						{portfolio.isLoading ? (
							<Skeleton className="h-8 w-12" />
						) : (
							<p className="font-bold text-2xl">
								{portfolio.data?.positions?.length ?? 0}
							</p>
						)}
					</CardContent>
				</Card>
			</div>

			<div className="grid gap-6 lg:grid-cols-2">
				{/* Strategies */}
				<Card>
					<CardHeader>
						<CardTitle>Strategies</CardTitle>
						<CardDescription>Your trading strategies</CardDescription>
					</CardHeader>
					<CardContent>
						{strategies.isLoading ? (
							<div className="space-y-2">
								{[1, 2, 3].map((i) => (
									<Skeleton className="h-12 w-full" key={i} />
								))}
							</div>
						) : strategies.data?.length === 0 ? (
							<div className="py-8 text-center text-muted-foreground text-sm">
								<p>No strategies yet.</p>
								<Link className="text-primary underline" to="/strategies">
									Create your first strategy
								</Link>
							</div>
						) : (
							<div className="space-y-2">
								{strategies.data?.map((s) => (
									<div
										className="flex items-center justify-between rounded-lg border p-3"
										key={s.id}
									>
										<div>
											<p className="font-medium">{s.name}</p>
											<p className="text-muted-foreground text-xs capitalize">
												{s.type} · {s.symbols || "No symbols"} · {s.timeframe}
											</p>
										</div>
										<span
											className={`rounded-full px-2 py-0.5 text-xs ${
												s.isActive
													? "bg-green-500/10 text-green-500"
													: "bg-muted text-muted-foreground"
											}`}
										>
											{s.isActive ? "Active" : "Inactive"}
										</span>
									</div>
								))}
							</div>
						)}
					</CardContent>
				</Card>

				{/* Recent Backtests */}
				<Card>
					<CardHeader>
						<CardTitle>Recent Backtests</CardTitle>
						<CardDescription>Latest backtest results</CardDescription>
					</CardHeader>
					<CardContent>
						{backtests.isLoading ? (
							<div className="space-y-2">
								{[1, 2, 3].map((i) => (
									<Skeleton className="h-12 w-full" key={i} />
								))}
							</div>
						) : backtests.data?.length === 0 ? (
							<div className="py-8 text-center text-muted-foreground text-sm">
								<p>No backtests yet.</p>
								<Link className="text-primary underline" to="/backtests">
									Run your first backtest
								</Link>
							</div>
						) : (
							<div className="space-y-2">
								{backtests.data?.slice(0, 5).map((b) => (
									<div
										className="flex items-center justify-between rounded-lg border p-3"
										key={b.id}
									>
										<div>
											<p className="font-medium">
												{b.strategy?.name ?? "Unknown"} — {b.symbol}
											</p>
											<p className="text-muted-foreground text-xs">
												{b.totalReturn != null
													? `${(b.totalReturn * 100).toFixed(2)}% return`
													: "Pending"}{" "}
												· {b.totalTrades ?? 0} trades
											</p>
										</div>
										<span
											className={`rounded-full px-2 py-0.5 text-xs ${
												b.status === "completed"
													? "bg-green-500/10 text-green-500"
													: b.status === "failed"
														? "bg-red-500/10 text-red-500"
														: b.status === "running"
															? "bg-blue-500/10 text-blue-500"
															: "bg-muted text-muted-foreground"
											}`}
										>
											{b.status}
										</span>
									</div>
								))}
							</div>
						)}
					</CardContent>
				</Card>

				{/* Positions */}
				<Card>
					<CardHeader>
						<CardTitle>Positions</CardTitle>
						<CardDescription>Current open positions</CardDescription>
					</CardHeader>
					<CardContent>
						{portfolio.isLoading ? (
							<div className="space-y-2">
								{[1, 2].map((i) => (
									<Skeleton className="h-12 w-full" key={i} />
								))}
							</div>
						) : (portfolio.data?.positions?.length ?? 0) === 0 ? (
							<div className="py-8 text-center text-muted-foreground text-sm">
								No open positions
							</div>
						) : (
							<div className="space-y-2">
								{portfolio.data?.positions?.map((p) => (
									<div
										className="flex items-center justify-between rounded-lg border p-3"
										key={p.id}
									>
										<div>
											<p className="font-medium">{p.symbol}</p>
											<p className="text-muted-foreground text-xs">
												{p.quantity} shares @ ${p.averageCost?.toFixed(2)}
											</p>
										</div>
										<span
											className={`font-medium text-sm ${
												(p.unrealizedPnl ?? 0) >= 0
													? "text-green-500"
													: "text-red-500"
											}`}
										>
											{(p.unrealizedPnl ?? 0) >= 0 ? "+" : ""}$
											{(p.unrealizedPnl ?? 0).toFixed(2)}
										</span>
									</div>
								))}
							</div>
						)}
					</CardContent>
				</Card>

				{/* Recent Trades */}
				<Card>
					<CardHeader>
						<CardTitle>Recent Trades</CardTitle>
						<CardDescription>Latest simulated trades</CardDescription>
					</CardHeader>
					<CardContent>
						{recentTrades.isLoading ? (
							<div className="space-y-2">
								{[1, 2, 3].map((i) => (
									<Skeleton className="h-12 w-full" key={i} />
								))}
							</div>
						) : recentTrades.data?.length === 0 ? (
							<div className="py-8 text-center text-muted-foreground text-sm">
								No trades yet
							</div>
						) : (
							<div className="space-y-2">
								{recentTrades.data?.slice(0, 5).map((t) => (
									<div
										className="flex items-center justify-between rounded-lg border p-3"
										key={t.id}
									>
										<div>
											<p className="font-medium">
												<span
													className={
														t.side === "buy" ? "text-green-500" : "text-red-500"
													}
												>
													{t.side.toUpperCase()}
												</span>{" "}
												{t.symbol}
											</p>
											<p className="text-muted-foreground text-xs">
												{t.quantity} @ ${t.filledPrice.toFixed(2)}
												{t.signal ? ` · ${t.signal}` : ""}
											</p>
										</div>
										<p className="text-muted-foreground text-xs">
											{new Date(t.executedAt).toLocaleDateString()}
										</p>
									</div>
								))}
							</div>
						)}
					</CardContent>
				</Card>
			</div>
		</div>
	);
}
