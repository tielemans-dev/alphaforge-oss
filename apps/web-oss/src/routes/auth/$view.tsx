import { AuthView } from "@daveyplate/better-auth-ui";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/auth/$view")({
	component: RouteComponent,
});

function RouteComponent() {
	const { view } = Route.useParams();

	return (
		<main className="container mx-auto flex grow flex-col items-center justify-center gap-3 p-4 md:p-6">
			<AuthView pathname={view} />
		</main>
	);
}
