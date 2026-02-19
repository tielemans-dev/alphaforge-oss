import type { AppRouter } from "@alphaforge/api/routers/index";
import type { QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
	createRootRouteWithContext,
	HeadContent,
	Outlet,
	Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import type { TRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { useEffect } from "react";

import { Toaster } from "@/components/ui/sonner";

import { ErrorBoundary } from "../components/error-boundary";
import Header from "../components/header";
import { PostHogTracker } from "../components/posthog-provider";
import appCss from "../index.css?url";
import { initSentry } from "../lib/sentry";
export interface RouterAppContext {
	trpc: TRPCOptionsProxy<AppRouter>;
	queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<RouterAppContext>()({
	head: () => ({
		meta: [
			{
				charSet: "utf-8",
			},
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1",
			},
			{
				title: "AlphaForge — Quant Trading Platform",
			},
			{
				name: "og:title",
				content: "AlphaForge",
			},
			{
				name: "og:description",
				content:
					"Build, test, and compare trading strategies with algorithms, LLMs, or hybrid approaches",
			},
			{
				name: "og:type",
				content: "website",
			},
		],
		links: [
			{
				rel: "stylesheet",
				href: appCss,
			},
		],
	}),

	component: RootDocument,
});

function RootDocument() {
	useEffect(() => {
		initSentry();
	}, []);

	return (
		<html className="dark" lang="en">
			<head>
				<HeadContent />
			</head>
			<body>
				<PostHogTracker />
				<ErrorBoundary>
					<div className="grid h-svh grid-rows-[auto_1fr]">
						<Header />
						<Outlet />
					</div>
					<Toaster richColors />
					{import.meta.env.DEV && (
						<>
							<TanStackRouterDevtools position="bottom-left" />
							<ReactQueryDevtools
								buttonPosition="bottom-right"
								position="bottom"
							/>
						</>
					)}
				</ErrorBoundary>
				<Scripts />
			</body>
		</html>
	);
}
