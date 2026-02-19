import { env } from "@alphaforge/env/web";
import posthogClient from "posthog-js";

let posthogInitialised = false;

export function initPostHog() {
	if (posthogInitialised || typeof window === "undefined") {
		return;
	}

	if (!env.VITE_POSTHOG_KEY) {
		return;
	}

	posthogClient.init(env.VITE_POSTHOG_KEY, {
		api_host: env.VITE_POSTHOG_HOST,
		person_profiles: "identified_only",
		capture_pageview: false,
		capture_pageleave: true,
		autocapture: true,
	});

	posthogInitialised = true;
}

export function identifyUser(
	userId: string,
	properties?: Record<string, unknown>
) {
	posthogClient.identify(userId, properties);
}

export function resetUser() {
	posthogClient.reset();
}

export function captureEvent(
	eventName: string,
	properties?: Record<string, unknown>
) {
	posthogClient.capture(eventName, properties);
}

export function capturePageview(url: string) {
	posthogClient.capture("$pageview", {
		$current_url: url,
	});
}
