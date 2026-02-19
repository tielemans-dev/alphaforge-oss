import { env } from "@alphaforge/env/server";
import { PostHog } from "posthog-node";

const posthogClient = env.POSTHOG_API_KEY
	? new PostHog(env.POSTHOG_API_KEY, {
			host: env.POSTHOG_HOST,
			flushAt: 1,
			flushInterval: 0,
		})
	: null;

export async function trackServerEvent(
	userId: string,
	eventName: string,
	properties?: Record<string, unknown>
) {
	if (!posthogClient) {
		return;
	}

	posthogClient.capture({
		distinctId: userId,
		event: eventName,
		properties,
	});

	await posthogClient.flush();
}

export async function identifyServerUser(
	userId: string,
	properties: Record<string, unknown>
) {
	if (!posthogClient) {
		return;
	}

	posthogClient.identify({
		distinctId: userId,
		properties,
	});

	await posthogClient.flush();
}

export { posthogClient };
