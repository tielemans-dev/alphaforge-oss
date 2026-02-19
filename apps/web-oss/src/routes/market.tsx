import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";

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

export const Route = createFileRoute("/market")({
	component: MarketDataPage,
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

function MarketDataPage() {
	const trpc = useTRPC();
	const symbols = useQuery(trpc.marketData.symbols.queryOptions());

	return (
		<div className="container mx-auto max-w-5xl px-4 py-6">
			<div className="mb-6">
				<h1 className="font-bold text-2xl">Market Data</h1>
				<p className="text-muted-foreground text-sm">
					Browse available market data for backtesting
				</p>
			</div>

			{symbols.isLoading ? (
				<div className="space-y-3">
					{[1, 2, 3].map((i) => (
						<Skeleton className="h-16 w-full" key={i} />
					))}
				</div>
			) : symbols.data?.length === 0 ? (
				<Card>
					<CardContent className="py-12 text-center">
						<p className="mb-4 text-lg text-muted-foreground">
							No market data imported yet
						</p>
						<p className="mx-auto max-w-md text-muted-foreground text-xs">
							Market data (OHLCV candles) needs to be imported before you can
							run backtests. Support for fetching from Yahoo Finance, Alpha
							Vantage, and other providers is coming soon.
						</p>
						<div className="mt-6 space-y-2">
							<p className="font-medium text-muted-foreground text-xs">
								Planned data sources:
							</p>
							<div className="flex flex-wrap justify-center gap-2">
								{[
									"Yahoo Finance",
									"Alpha Vantage",
									"Polygon.io",
									"Binance",
									"Coinbase",
								].map((source) => (
									<span
										className="rounded-full bg-muted px-3 py-1 text-xs"
										key={source}
									>
										{source}
									</span>
								))}
							</div>
						</div>
					</CardContent>
				</Card>
			) : (
				<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
					{symbols.data?.map((s) => (
						<Card key={`${s.symbol}-${s.timeframe}`}>
							<CardHeader>
								<CardTitle>{s.symbol}</CardTitle>
								<CardDescription>Timeframe: {s.timeframe}</CardDescription>
							</CardHeader>
						</Card>
					))}
				</div>
			)}
		</div>
	);
}
