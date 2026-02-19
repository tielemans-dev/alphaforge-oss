import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";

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

export const Route = createFileRoute("/backtests")({
	component: BacktestsPage,
	beforeLoad: async () => {
		try {
			const session = await getUser();
			return { session };
		} catch {
			return { session: null };
		}
	},
	loader: ({ context }) => {
		if (!context.session) {
			throw redirect({ to: "/login" });
		}
	},
});

function getStatusStyle(status: string) {
	switch (status) {
		case "completed":
			return "bg-green-500/10 text-green-500";
		case "failed":
			return "bg-red-500/10 text-red-500";
		case "running":
			return "bg-blue-500/10 text-blue-500";
		default:
			return "bg-muted text-muted-foreground";
	}
}

function BacktestMetrics({
	backtest,
}: {
	backtest: {
		totalReturn?: number | null;
		sharpeRatio?: number | null;
		maxDrawdown?: number | null;
		winRate?: number | null;
		totalTrades?: number | null;
		status: string;
		errorMessage?: string | null;
	};
}) {
	if (backtest.status === "completed") {
		return (
			<div className="grid grid-cols-2 gap-4 text-sm md:grid-cols-5">
				<div>
					<p className="text-muted-foreground text-xs">Return</p>
					<p
						className={`font-medium ${(backtest.totalReturn ?? 0) >= 0 ? "text-green-500" : "text-red-500"}`}
					>
						{((backtest.totalReturn ?? 0) * 100).toFixed(2)}%
					</p>
				</div>
				<div>
					<p className="text-muted-foreground text-xs">Sharpe</p>
					<p className="font-medium">
						{backtest.sharpeRatio?.toFixed(2) ?? "—"}
					</p>
				</div>
				<div>
					<p className="text-muted-foreground text-xs">Max Drawdown</p>
					<p className="font-medium text-red-500">
						{backtest.maxDrawdown != null
							? `${(backtest.maxDrawdown * 100).toFixed(2)}%`
							: "—"}
					</p>
				</div>
				<div>
					<p className="text-muted-foreground text-xs">Win Rate</p>
					<p className="font-medium">
						{backtest.winRate != null
							? `${(backtest.winRate * 100).toFixed(1)}%`
							: "—"}
					</p>
				</div>
				<div>
					<p className="text-muted-foreground text-xs">Trades</p>
					<p className="font-medium">{backtest.totalTrades ?? 0}</p>
				</div>
			</div>
		);
	}

	if (backtest.status === "failed") {
		return (
			<p className="text-red-500 text-sm">
				{backtest.errorMessage ?? "Backtest failed"}
			</p>
		);
	}

	return (
		<p className="text-muted-foreground text-sm">
			{backtest.status === "running" ? "Running..." : "Queued"}
		</p>
	);
}

function BacktestsPage() {
	const trpc = useTRPC();
	const backtests = useQuery(trpc.backtests.list.queryOptions());

	if (backtests.isLoading) {
		return (
			<div className="container mx-auto max-w-5xl px-4 py-6">
				<PageHeader />
				<div className="space-y-3">
					{[1, 2, 3].map((i) => (
						<Skeleton className="h-24 w-full" key={i} />
					))}
				</div>
			</div>
		);
	}

	if (!backtests.data?.length) {
		return (
			<div className="container mx-auto max-w-5xl px-4 py-6">
				<PageHeader />
				<Card>
					<CardContent className="py-12 text-center">
						<p className="mb-2 text-muted-foreground">No backtests yet.</p>
						<p className="text-muted-foreground text-xs">
							Create a strategy first, then run a backtest to see how it would
							have performed on historical data.
						</p>
					</CardContent>
				</Card>
			</div>
		);
	}

	return (
		<div className="container mx-auto max-w-5xl px-4 py-6">
			<PageHeader />
			<div className="space-y-3">
				{backtests.data.map((b) => (
					<Card key={b.id}>
						<CardHeader className="pb-2">
							<div className="flex items-center justify-between">
								<CardTitle className="text-lg">
									{b.strategy?.name ?? "Unknown Strategy"} — {b.symbol}
								</CardTitle>
								<span
									className={`rounded-full px-2 py-0.5 font-medium text-xs ${getStatusStyle(b.status)}`}
								>
									{b.status}
								</span>
							</div>
							<CardDescription>
								{new Date(b.startDate).toLocaleDateString()} →{" "}
								{new Date(b.endDate).toLocaleDateString()}
							</CardDescription>
						</CardHeader>
						<CardContent>
							<BacktestMetrics backtest={b} />
						</CardContent>
					</Card>
				))}
			</div>
		</div>
	);
}

function PageHeader() {
	return (
		<div className="mb-6 flex items-center justify-between">
			<div>
				<h1 className="font-bold text-2xl">Backtests</h1>
				<p className="text-muted-foreground text-sm">
					Test strategies against historical market data
				</p>
			</div>
			<Button disabled>+ New Backtest</Button>
		</div>
	);
}
