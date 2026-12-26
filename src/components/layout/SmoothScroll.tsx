import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useEffect } from "react";
import { gsap, MOTION_OK, ScrollTrigger } from "#/lib/gsap";
import { setLenis } from "#/lib/scroll";

/** Lenis eases the mouse wheel. It is off for reduced motion, and touch scrolling stays native. */
export function SmoothScroll() {
	useEffect(() => {
		const mm = gsap.matchMedia();
		mm.add(MOTION_OK, () => {
			const lenis = new Lenis({ lerp: 0.14 });
			setLenis(lenis);
			const tick = (time: number) => lenis.raf(time * 1000);
			lenis.on("scroll", ScrollTrigger.update);
			gsap.ticker.add(tick);
			gsap.ticker.lagSmoothing(0);
			return () => {
				setLenis(null);
				gsap.ticker.remove(tick);
				lenis.destroy();
			};
		});
		return () => mm.revert();
	}, []);
	return null;
}
