import { type ReactNode, useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "#/lib/gsap";

/** Children marked with data-reveal rise into place once, when they enter the screen. */
export function Reveal({
	children,
	className,
}: {
	children: ReactNode;
	className?: string;
}) {
	const ref = useRef<HTMLDivElement>(null);
	useGSAP(
		() => {
			const mm = gsap.matchMedia();
			mm.add(MOTION_OK, () => {
				for (const item of gsap.utils.toArray<HTMLElement>(
					"[data-reveal]",
					ref.current,
				)) {
					// Anything already on screen stays put, so nothing flashes after hydration.
					if (item.getBoundingClientRect().top < window.innerHeight * 0.9)
						continue;
					gsap.from(item, {
						y: 36,
						// Not autoAlpha: screen readers must find text that is not on screen yet.
						opacity: 0,
						scrollTrigger: { trigger: item, start: "top 90%", once: true },
					});
				}
			});
		},
		{ scope: ref },
	);
	return (
		<div ref={ref} className={className}>
			{children}
		</div>
	);
}
