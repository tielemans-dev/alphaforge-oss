import { createFileRoute, Navigate } from "@tanstack/react-router";

export const Route = createFileRoute("/login")({
	component: () => <Navigate params={{ view: "sign-in" }} to="/auth/$view" />,
});
