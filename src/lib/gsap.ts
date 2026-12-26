/** Single place that registers GSAP plugins. Import gsap from here, never from "gsap". */
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { Flip } from "gsap/Flip";
import { Physics2DPlugin } from "gsap/Physics2DPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(
	useGSAP,
	ScrollTrigger,
	SplitText,
	DrawSVGPlugin,
	Physics2DPlugin,
	Flip,
);
gsap.defaults({ ease: "power3.out", duration: 0.7 });

/** Media queries for gsap.matchMedia(). Put every animation behind MOTION_OK. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export const MOTION_OK_DESKTOP = `${MOTION_OK} and (min-width: 1024px)`;

/** For event handlers: 0 when the user asked for less motion, so the end state shows at once. */
export function motionDuration(seconds: number) {
	return typeof window !== "undefined" && window.matchMedia(MOTION_OK).matches
		? seconds
		: 0;
}

export { Flip, gsap, ScrollTrigger, SplitText, useGSAP };
