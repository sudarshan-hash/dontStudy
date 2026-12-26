import { Link } from "@tanstack/react-router";
import { ArrowRight, Star } from "lucide-react";
import { useRef } from "react";
import { Doodle } from "#/components/play/Doodle";
import { gsap, motionDuration, useGSAP } from "#/lib/gsap";
import { useStars } from "#/lib/stars";
import type { LabMeta } from "./meta";

/** One line in a list of games or labs. The drawing is drawn again when the mouse comes. */
export function PlayRow({ item }: { item: LabMeta }) {
	const row = useRef<HTMLLIElement>(null);
	const stars = useStars();
	const { contextSafe } = useGSAP({ scope: row });
	const draw = contextSafe(() => {
		if (motionDuration(1) === 0) return;
		gsap.fromTo(
			"svg.doodle path",
			{ drawSVG: "0%" },
			{
				drawSVG: "100%",
				duration: 0.5,
				stagger: 0.08,
				ease: "power1.inOut",
				overwrite: true,
			},
		);
	});
	return (
		<li
			ref={row}
			data-reveal
			className="border-rule border-b"
			onPointerEnter={(event) => event.pointerType === "mouse" && draw()}
		>
			<Link
				to="/labs/$slug"
				params={{ slug: item.slug }}
				className="grid grid-cols-[3.5rem_minmax(0,1fr)] items-center gap-x-5 gap-y-1 py-5 sm:grid-cols-[4.5rem_minmax(0,2fr)_minmax(0,3fr)_auto] sm:gap-x-8"
			>
				<Doodle
					slug={item.slug}
					className="doodle row-span-2 size-14 text-pen sm:row-span-1 sm:size-16"
				/>
				<span className="font-bold text-2xl sm:text-3xl">
					<span className="sweep">{item.title}</span>
					{stars[item.slug] && (
						<>
							<Star
								aria-hidden
								size={24}
								strokeWidth={2.5}
								className="ml-3 inline-block -translate-y-0.5 fill-hi text-ink"
							/>
							<span className="sr-only">, finished</span>
						</>
					)}
				</span>
				<span className="text-lg sm:text-xl">{item.question}</span>
				<ArrowRight aria-hidden className="hidden text-pen sm:block" />
			</Link>
		</li>
	);
}

/** Games and labs in the side column of a day or a concept. */
export function PlayLinks({ items }: { items: LabMeta[] }) {
	if (items.length === 0) return null;
	return (
		<div>
			<h2 className="font-bold text-xl">Play with it</h2>
			<ul className="mt-3 border-rule border-t">
				{items.map((item) => (
					<li key={item.slug} className="border-rule border-b">
						<Link
							to="/labs/$slug"
							params={{ slug: item.slug }}
							className="flex items-center gap-4 py-3"
						>
							<Doodle slug={item.slug} className="size-11 text-pen" />
							<span>
								<span className="block font-semibold text-lg">
									<span className="sweep">{item.title}</span>
								</span>
								<span className="block text-ink-soft">{item.question}</span>
							</span>
						</Link>
					</li>
				))}
			</ul>
		</div>
	);
}
