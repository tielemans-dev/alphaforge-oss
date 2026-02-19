import { env } from "@alphaforge/env/web";
import {
	browserProfilingIntegration,
	browserTracingIntegration,
	init,
	replayIntegration,
	type SeverityLevel,
	captureException as sentryCaptureException,
	captureMessage as sentryCaptureMessage,
	setUser as sentrySetUser,
} from "@sentry/react";

let sentryInitialised = false;

export function initSentry() {
	if (sentryInitialised || typeof window === "undefined") {
		return;
	}

	if (!env.VITE_SENTRY_DSN) {
		return;
	}

	init({
		dsn: env.VITE_SENTRY_DSN,
		environment: env.VITE_SENTRY_ENVIRONMENT,
		release: env.VITE_SENTRY_RELEASE,
		integrations: [
			browserTracingIntegration(),
			replayIntegration({
				maskAllText: false,
				blockAllMedia: false,
			}),
			browserProfilingIntegration(),
		],
		tracesSampleRate: env.VITE_SENTRY_ENVIRONMENT === "production" ? 0.1 : 1.0,
		replaysSessionSampleRate:
			env.VITE_SENTRY_ENVIRONMENT === "production" ? 0.1 : 1.0,
		replaysOnErrorSampleRate: 1.0,
		profilesSampleRate:
			env.VITE_SENTRY_ENVIRONMENT === "production" ? 0.1 : 1.0,
	});

	sentryInitialised = true;
}

export function setUser(user: { id: string; email?: string; name?: string }) {
	sentrySetUser(user);
}

export function clearUser() {
	sentrySetUser(null);
}

export function captureException(error: unknown) {
	sentryCaptureException(error);
}

export function captureMessage(message: string, level?: SeverityLevel) {
	sentryCaptureMessage(message, level);
}
