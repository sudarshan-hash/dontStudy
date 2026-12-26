import { type RefObject, useLayoutEffect, useReducer, useRef } from "react";
import { Flip, gsap, motionDuration } from "#/lib/gsap";

const SELECTOR = "[data-flip-id]";

/** Call the returned function just before a state change. Items with data-flip-id then glide to their new place. */
export function useFlip(root: RefObject<HTMLElement | null>) {
	const before = useRef<Flip.FlipState | null>(null);
	const [, render] = useReducer((count: number) => count + 1, 0);

	useLayoutEffect(() => {
		const state = before.current;
		if (!state || !root.current) return;
		before.current = null;
		Flip.from(state, {
			targets: root.current.querySelectorAll(SELECTOR),
			duration: motionDuration(0.5),
			ease: "back.out(1.2)",
			scale: true,
			zIndex: 30,
			clearProps: "transform,zIndex",
		});
	});

	return () => {
		if (!root.current) return;
		const items = root.current.querySelectorAll(SELECTOR);
		before.current = Flip.getState(items);
		gsap.killTweensOf(items);
		gsap.set(items, { clearProps: "transform" });
		render();
	};
}
