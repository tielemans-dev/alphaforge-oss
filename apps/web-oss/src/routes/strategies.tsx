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

export const Route = createFileRoute("/strategies")({
	component: StrategiesPage,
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

const STRATEGY_TYPE_LABELS = {
	algorithmic: { label: "Algorithmic", emoji: "🔢", color: "text-blue-500" },
	llm: { label: "LLM-Based", emoji: "🧠", color: "text-purple-500" },
	hybrid: { label: "Hybrid", emoji: "⚡", color: "text-amber-500" },
} as const;

function StrategiesPage() {
	const trpc = useTRPC();
	const strategies = useQuery(trpc.strategies.list.queryOptions());

	return (
		<div className="container mx-auto max-w-5xl px-4 py-6">
			<div className="mb-6 flex items-center justify-between">
				<div>
					<h1 className="font-bold text-2xl">Strategies</h1>
					<p className="text-muted-foreground text-sm">
						Build and manage your trading strategies
					</p>
				</div>
				{/* TODO: Link to strategy builder once implemented */}
				<Button disabled>+ New Strategy</Button>
			</div>

			{/* Strategy type guide */}
			<div className="mb-6 grid gap-4 md:grid-cols-3">
				{(
					Object.entries(STRATEGY_TYPE_LABELS) as [
						keyof typeof STRATEGY_TYPE_LABELS,
						(typeof STRATEGY_TYPE_LABELS)[keyof typeof STRATEGY_TYPE_LABELS],
					][]
				).map(([type, { label, emoji, color }]) => (
					<Card className="border-dashed" key={type}>
						<CardHeader className="pb-2">
							<CardTitle
								className={`flex items-center gap-2 text-base ${color}`}
							>
								{emoji} {label}
							</CardTitle>
						</CardHeader>
						<CardContent className="text-muted-foreground text-xs">
							{type === "algorithmic" &&
								"Pure technical indicators — RSI, MACD, moving averages, mean reversion, momentum."}
							{type === "llm" &&
								"Feed market data and news to an LLM to generate buy/sell/hold signals."}
							{type === "hybrid" &&
								"Algorithmic signals filtered or confirmed by an LLM for higher conviction trades."}
						</CardContent>
					</Card>
				))}
			</div>

			{/* Strategy list */}
			{strategies.isLoading ? (
				<div className="space-y-3">
					{[1, 2, 3].map((i) => (
						<Skeleton className="h-24 w-full" key={i} />
					))}
				</div>
			) : strategies.data?.length === 0 ? (
				<Card>
					<CardContent className="py-12 text-center">
						<p className="mb-2 text-muted-foreground">
							No strategies yet. Create one to get started!
						</p>
						<p className="text-muted-foreground text-xs">
							Strategies define the rules for when to buy and sell. You can use
							technical indicators, LLM prompts, or a combination of both.
						</p>
					</CardContent>
				</Card>
			) : (
				<div className="space-y-3">
					{strategies.data?.map((s) => {
						const typeInfo =
							STRATEGY_TYPE_LABELS[s.type as keyof typeof STRATEGY_TYPE_LABELS];
						return (
							<Card key={s.id}>
								<CardHeader className="pb-2">
									<div className="flex items-center justify-between">
										<CardTitle className="text-lg">{s.name}</CardTitle>
										<div className="flex items-center gap-2">
											<span
												className={`rounded-full px-2 py-0.5 text-xs ${
													s.isActive
														? "bg-green-500/10 text-green-500"
														: "bg-muted text-muted-foreground"
												}`}
											>
												{s.isActive ? "Active" : "Inactive"}
											</span>
											<span className={`text-xs ${typeInfo?.color ?? ""}`}>
												{typeInfo?.emoji} {typeInfo?.label ?? s.type}
											</span>
										</div>
									</div>
									{s.description && (
										<CardDescription>{s.description}</CardDescription>
									)}
								</CardHeader>
								<CardContent>
									<div className="flex items-center gap-4 text-muted-foreground text-xs">
										<span>📊 {s.symbols || "No symbols"}</span>
										<span>⏱ {s.timeframe}</span>
										<span>
											Updated {new Date(s.updatedAt).toLocaleDateString()}
										</span>
									</div>
								</CardContent>
							</Card>
						);
					})}
				</div>
			)}
		</div>
	);
}
