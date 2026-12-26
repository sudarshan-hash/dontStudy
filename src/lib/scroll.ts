/** Moving the page from code. While Lenis runs, it owns the scroll position, so it has to do the move. */
import type Lenis from "lenis";
import type { MouseEvent } from "react";

let lenis: Lenis | null = null;
export function setLenis(next: Lenis | null) {
	lenis = next;
}

export function scrollToTop() {
	if (lenis) lenis.scrollTo(0, { duration: 0.9 });
	else window.scrollTo({ top: 0, behavior: "instant" });
}

/** For links in the header and footer. A link to the page you are on changes nothing, so it goes to the top. */
export function topIfHere(event: MouseEvent<HTMLAnchorElement>) {
	if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
	if (event.currentTarget.pathname !== window.location.pathname) return;
	event.preventDefault();
	scrollToTop();
}
