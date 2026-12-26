import { useRef } from "react";
import { gsap, motionDuration, SplitText, useGSAP } from "#/lib/gsap";

/** Shows text word by word, the way a model streams its answer. */
export function StreamText({
	text,
	className,
}: {
	text: string;
	className?: string;
}) {
	const ref = useRef<HTMLParagraphElement>(null);
	useGSAP(
		() => {
			if (motionDuration(1) === 0) return;
			const split = SplitText.create(ref.current, {
				type: "words",
				aria: "none",
			});
			gsap.from(split.words, { autoAlpha: 0, duration: 0.05, stagger: 0.055 });
			return () => split.revert();
		},
		{ dependencies: [text], revertOnUpdate: true },
	);
	return (
		<p key={text} ref={ref} className={className}>
			{text}
		</p>
	);
}
