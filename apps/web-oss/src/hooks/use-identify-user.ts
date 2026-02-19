import { useEffect, useRef } from "react";
import { authClient } from "../lib/auth-client";
import { identifyUser, resetUser } from "../lib/posthog";
import { clearUser, setUser } from "../lib/sentry";

export function useIdentifyUser() {
	const { data: session, isPending } = authClient.useSession();
	const previousUserId = useRef<string | null>(null);

	useEffect(() => {
		if (isPending) {
			return;
		}

		const currentUserId = session?.user?.id ?? null;

		if (currentUserId !== previousUserId.current) {
			if (currentUserId && session?.user) {
				identifyUser(currentUserId, {
					email: session.user.email,
					name: session.user.name,
				});

				setUser({
					id: currentUserId,
					email: session.user.email ?? undefined,
					name: session.user.name ?? undefined,
				});
			} else if (previousUserId.current) {
				resetUser();
				clearUser();
			}

			previousUserId.current = currentUserId;
		}
	}, [session, isPending]);
}
