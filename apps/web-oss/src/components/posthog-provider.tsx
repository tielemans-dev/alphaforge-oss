import { useLocation } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useIdentifyUser } from "../hooks/use-identify-user";
import { capturePageview, initPostHog } from "../lib/posthog";

/**
 * PostHog analytics tracker component.
 *
 * Place this as a sibling component (not a wrapper) inside RootDocument
 * to track pageviews and identify users. This pattern avoids hydration
 * issues that occur when using state-based providers in the router's Wrap.
 *
 * Usage in __root.tsx:
 * ```tsx
 * <PostHogTracker />
 * <Outlet />
 * ```
 */
export function PostHogTracker() {
	const location = useLocation();
	const previousPathname = useRef<string | null>(null);

	// Initialize PostHog on mount
	useEffect(() => {
		initPostHog();
	}, []);

	// Identify user when they're logged in
	useIdentifyUser();

	// Track pageviews on route changes
	useEffect(() => {
		if (previousPathname.current !== location.pathname) {
			capturePageview(window.location.href);
			previousPathname.current = location.pathname;
		}
	}, [location.pathname]);

	return null;
}
