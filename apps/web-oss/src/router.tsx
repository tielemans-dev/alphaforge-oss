import type { AppRouter } from "@alphaforge/api/routers/index";
import { AuthQueryProvider } from "@daveyplate/better-auth-tanstack";
import { AuthUIProviderTanstack } from "@daveyplate/better-auth-ui/tanstack";
import {
	QueryCache,
	QueryClient,
	QueryClientProvider,
} from "@tanstack/react-query";
import {
	createRouter as createTanStackRouter,
	Link,
	useRouter,
} from "@tanstack/react-router";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import type { ReactNode } from "react";
import { toast } from "sonner";

import "./index.css";
import Loader from "./components/loader";
import { authClient } from "./lib/auth-client";
import { routeTree } from "./routeTree.gen";
import { TRPCProvider } from "./utils/trpc";

export const queryClient = new QueryClient({
	queryCache: new QueryCache({
		onError: (error, query) => {
			toast.error(error.message, {
				action: {
					label: "retry",
					onClick: query.invalidate,
				},
			});
		},
	}),
	defaultOptions: { queries: { staleTime: 60 * 1000 } },
});

const trpcClient = createTRPCClient<AppRouter>({
	links: [
		httpBatchLink({
			url: "/api/trpc",
			fetch(url, options) {
				return fetch(url, {
					...options,
					credentials: "include",
				});
			},
		}),
	],
});

const trpc = createTRPCOptionsProxy({
	client: trpcClient,
	queryClient,
});

function AuthProviders({ children }: { children: ReactNode }) {
	const router = useRouter();

	return (
		<AuthQueryProvider>
			<AuthUIProviderTanstack
				authClient={authClient}
				basePath="/auth"
				Link={({ href, ...props }) => <Link to={href} {...props} />}
				navigate={(href) => router.navigate({ to: href })}
				redirectTo="/dashboard"
				replace={(href) => router.navigate({ to: href, replace: true })}
			>
				{children}
			</AuthUIProviderTanstack>
		</AuthQueryProvider>
	);
}

export const getRouter = () => {
	const router = createTanStackRouter({
		routeTree,
		scrollRestoration: true,
		defaultPreloadStaleTime: 0,
		context: { trpc, queryClient },
		defaultPendingComponent: () => <Loader />,
		defaultNotFoundComponent: () => <div>Not Found</div>,
		// Wrap renders BEFORE RouterProvider context - use for providers that don't need router
		Wrap: ({ children }) => (
			<QueryClientProvider client={queryClient}>
				<TRPCProvider queryClient={queryClient} trpcClient={trpcClient}>
					{children}
				</TRPCProvider>
			</QueryClientProvider>
		),
		// InnerWrap renders AFTER RouterProvider context - use for providers that need useRouter
		InnerWrap: ({ children }) => <AuthProviders>{children}</AuthProviders>,
	});
	return router;
};

declare module "@tanstack/react-router" {
	interface Register {
		router: ReturnType<typeof getRouter>;
	}
}
