import { gsap, motionDuration } from "#/lib/gsap";

const colours = ["var(--hi)", "var(--pen)", "var(--red)", "var(--tick)"];

/** Bits of coloured paper fly out of an element. Used only when something is really finished. */
export function burst(from: Element | null) {
	if (!from || motionDuration(1) === 0) return;
	const box = from.getBoundingClientRect();
	const layer = document.createElement("div");
	layer.setAttribute("aria-hidden", "true");
	layer.style.cssText = `position:fixed;left:${box.left + box.width / 2}px;top:${box.top + box.height / 2}px;z-index:60;pointer-events:none`;
	for (let i = 0; i < 26; i++) {
		const bit = document.createElement("span");
		bit.style.cssText = `position:absolute;width:${gsap.utils.random(7, 14)}px;height:${gsap.utils.random(5, 9)}px;border-radius:2px;background:${colours[i % colours.length]}`;
		layer.append(bit);
	}
	document.body.append(layer);
	gsap.to(layer.children, {
		duration: 1.5,
		physics2D: {
			velocity: "random(260, 560)",
			angle: "random(-160, -20)",
			gravity: 900,
		},
		rotation: "random(-540, 540)",
		ease: "none",
		onComplete: () => layer.remove(),
	});
	gsap.to(layer.children, { opacity: 0, duration: 0.4, delay: 1.1 });
}

/** A short "no" shake for something that was refused. */
export function shake(element: Element | null) {
	if (!element || motionDuration(1) === 0) return;
	gsap.fromTo(
		element,
		{ x: -9 },
		{
			x: 0,
			duration: 0.55,
			ease: "elastic.out(1.6, 0.22)",
			clearProps: "transform",
		},
	);
}
