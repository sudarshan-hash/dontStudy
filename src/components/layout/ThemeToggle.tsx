import { Moon, Sun } from "lucide-react";

export const THEME_KEY = "dontstudy.theme";

/** Runs in <head> before the first paint: sets the saved theme and allows intro motion. */
export const headScript = `(function(){var d=document.documentElement;try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")d.dataset.theme=t}catch(e){}if(matchMedia("(prefers-reduced-motion: no-preference)").matches)d.classList.add("motion")})()`;

export function ThemeToggle() {
	function toggle() {
		const root = document.documentElement;
		const current =
			root.dataset.theme ??
			(window.matchMedia("(prefers-color-scheme: dark)").matches
				? "dark"
				: "light");
		const next = current === "dark" ? "light" : "dark";
		root.dataset.theme = next;
		try {
			localStorage.setItem(THEME_KEY, next);
		} catch {
			// The theme still changes for this visit.
		}
	}
	return (
		<button
			type="button"
			onClick={toggle}
			aria-label="Switch between light and dark"
			className="grid size-11 place-items-center rounded-lg hover:bg-rule"
		>
			<Moon aria-hidden size={20} className="theme-light-only" />
			<Sun aria-hidden size={20} className="theme-dark-only" />
		</button>
	);
}
