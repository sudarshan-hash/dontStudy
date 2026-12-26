import { Link, useLocation } from "@tanstack/react-router";
import { cx } from "#/lib/cx";
import { topIfHere } from "#/lib/scroll";
import { pages } from "./pages";

/**
 * One list of links for every screen. On phones it is a tab bar at the bottom, where the thumb is,
 * and a highlighter slides to the current page. From `sm` it is a row in the header.
 * The height of the bar is `--tabbar` in styles.css.
 */
export function MainNav() {
	const path = useLocation({ select: (location) => location.pathname });
	// A day belongs to the plan.
	const current = pages.findIndex(
		(page) =>
			path.startsWith(page.to) ||
			(page.to === "/plan" && path.startsWith("/day/")),
	);
	return (
		<nav
			aria-label="Main"
			className="fixed inset-x-0 bottom-0 h-(--tabbar) border-ink border-t-2 bg-paper px-1 sm:static sm:ml-auto sm:h-auto sm:border-0 sm:px-0"
		>
			<div className="relative mx-auto max-w-md sm:max-w-none">
				<span
					aria-hidden
					style={{ translate: `${Math.max(current, 0) * 100}% 0` }}
					className={cx(
						"absolute top-1.5 left-0 w-1/5 transition-[translate,opacity] duration-400 ease-pen motion-reduce:transition-none sm:hidden",
						current < 0 && "opacity-0",
					)}
				>
					<span className="mx-auto block h-7.5 w-13 -rotate-3 rounded-lg bg-hi" />
				</span>
				<ul className="relative grid grid-cols-5 sm:flex sm:gap-2">
					{pages.map(({ to, label, Icon }, index) => {
						const isCurrent = index === current;
						return (
							<li key={to}>
								<Link
									to={to}
									onClick={topIfHere}
									className={cx(
										"flex h-15 flex-col items-center gap-1 rounded-lg pt-2.5 text-[0.8rem] leading-none transition-transform duration-150 active:scale-92 motion-reduce:transition-none",
										"sm:h-auto sm:min-h-11 sm:flex-row sm:px-3 sm:pt-0 sm:font-semibold sm:text-base sm:underline-offset-8 sm:hover:underline sm:active:scale-100",
										isCurrent
											? "font-extrabold sm:text-pen sm:underline sm:decoration-[3px]"
											: "font-medium text-ink-soft sm:text-ink",
									)}
								>
									<Icon
										aria-hidden
										size={23}
										strokeWidth={isCurrent ? 2.4 : 1.9}
										className={cx("sm:hidden", isCurrent && "text-on-hi")}
									/>
									{label}
								</Link>
							</li>
						);
					})}
				</ul>
			</div>
		</nav>
	);
}
