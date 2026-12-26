import { Link } from "@tanstack/react-router";
import { useProgress } from "#/lib/progress";
import { topIfHere } from "#/lib/scroll";
import { Logo } from "./Logo";
import { MainNav } from "./MainNav";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
	const { today } = useProgress();
	return (
		<header className="sticky top-0 z-40 border-rule border-b bg-paper">
			<div className="mx-auto flex max-w-[88rem] items-center gap-x-3 px-4 sm:gap-x-8 sm:px-8">
				<Link
					to="/"
					onClick={topIfHere}
					aria-label="dontStudy, home"
					className="flex min-h-14 items-center"
				>
					<Logo />
				</Link>
				<MainNav />
				<Link
					to="/day/$day"
					params={{ day: String(today.day) }}
					onClick={topIfHere}
					className="ml-auto flex min-h-11 items-center sm:hidden"
				>
					<span className="rounded-full border-2 border-ink px-3.5 py-1 font-bold text-[0.95rem] leading-tight">
						<span className="sr-only">Open </span>Day {today.day}
					</span>
				</Link>
				<ThemeToggle />
			</div>
		</header>
	);
}
