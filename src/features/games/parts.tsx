import { Check, X } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { burst } from "#/components/play/burst";
import type { LabSlug } from "#/content/types";
import { motionDuration } from "#/lib/gsap";
import { playKey, tick } from "#/lib/progress";
import { giveStar } from "#/lib/stars";

export { Conclusion, choiceClass, LabFrame } from "#/features/labs/parts";

/** The job of the player, in one or two sentences. */
export function Goal({
	drag = true,
	children,
}: {
	/** Shows how to move the cards. */
	drag?: boolean;
	children: ReactNode;
}) {
	return (
		<div className="max-w-[62ch]">
			<p className="text-xl">{children}</p>
			{drag && (
				<p className="mt-2 text-ink-soft">
					Drag the cards with your mouse. You can also click a card, then a
					place.
				</p>
			)}
		</div>
	);
}

/** Saves the star, ticks the game in the plan and throws paper bits from the given element. */
export function win(slug: LabSlug, from: Element | null) {
	giveStar(slug);
	tick(playKey(slug), true);
	burst(from);
}

/**
 * Stays on the page while empty, so screen readers announce the result when it arrives.
 * New text scrolls into view. Turn `follow` off when the player is still holding something.
 */
export function Live({
	follow = true,
	children,
}: {
	follow?: boolean;
	children: ReactNode;
}) {
	const box = useRef<HTMLDivElement>(null);
	const last = useRef<string | null>(null);
	useEffect(() => {
		const text = box.current?.textContent ?? "";
		const isNew = last.current !== null && last.current !== text && text !== "";
		last.current = text;
		if (isNew && follow)
			box.current?.scrollIntoView({
				block: "nearest",
				behavior: motionDuration(1) > 0 ? "smooth" : "instant",
			});
	});
	return (
		<div ref={box} aria-live="polite" className="scroll-my-24">
			{children}
		</div>
	);
}

export function Verdict({
	good,
	title,
	children,
}: {
	good: boolean;
	title: string;
	children?: ReactNode;
}) {
	const Icon = good ? Check : X;
	return (
		<div className="flex max-w-[65ch] items-start gap-3">
			<Icon
				aria-hidden
				size={26}
				strokeWidth={3}
				className={
					good ? "mt-0.5 shrink-0 text-tick" : "mt-0.5 shrink-0 text-red"
				}
			/>
			<div className="min-w-0 space-y-2">
				<p className="font-bold text-xl leading-snug">{title}</p>
				{children}
			</div>
		</div>
	);
}

/** A right or wrong mark with a text for screen readers. */
export function Mark({ good, label }: { good: boolean; label: string }) {
	const Icon = good ? Check : X;
	return (
		<span className={good ? "text-tick" : "text-red"}>
			<Icon aria-hidden size={22} strokeWidth={3} />
			<span className="sr-only">{label}</span>
		</span>
	);
}
