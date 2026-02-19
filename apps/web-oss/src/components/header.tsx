import { Link } from "@tanstack/react-router";

import UserMenu from "./user-menu";

export default function Header() {
	const links = [
		{ to: "/", label: "AlphaForge" },
		{ to: "/dashboard", label: "Dashboard" },
		{ to: "/strategies", label: "Strategies" },
		{ to: "/backtests", label: "Backtests" },
		{ to: "/market", label: "Market Data" },
	] as const;

	return (
		<div>
			<div className="flex flex-row items-center justify-between px-4 py-2">
				<nav className="flex items-center gap-6 text-sm">
					{links.map(({ to, label }, i) => (
						<Link
							className={
								i === 0
									? "font-bold text-base"
									: "text-muted-foreground transition-colors hover:text-foreground"
							}
							key={to}
							to={to}
						>
							{label}
						</Link>
					))}
				</nav>
				<div className="flex items-center gap-2">
					<UserMenu />
				</div>
			</div>
			<hr />
		</div>
	);
}
