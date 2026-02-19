import { ErrorBoundary as SentryErrorBoundary } from "@sentry/react";
import type { ReactNode } from "react";

interface ErrorBoundaryProps {
	children: ReactNode;
}

function ErrorFallback({
	error,
	resetError,
}: {
	error: Error;
	resetError: () => void;
}) {
	return (
		<div className="flex min-h-screen flex-col items-center justify-center gap-4 p-4">
			<h1 className="font-bold text-2xl">Something went wrong</h1>
			<p className="text-muted-foreground">
				{error.message || "An unexpected error occurred"}
			</p>
			<button
				className="rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
				onClick={resetError}
				type="button"
			>
				Try again
			</button>
		</div>
	);
}

export function ErrorBoundary({ children }: ErrorBoundaryProps) {
	return (
		<SentryErrorBoundary
			fallback={({ error, resetError }) => (
				<ErrorFallback
					error={error instanceof Error ? error : new Error(String(error))}
					resetError={resetError}
				/>
			)}
		>
			{children}
		</SentryErrorBoundary>
	);
}
