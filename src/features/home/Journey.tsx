import { useRef, useState } from "react";
import { cx } from "#/lib/cx";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "#/lib/gsap";
import { Film } from "./journey/Film";
import { steps } from "./journey/steps";
import { buildFilm } from "./journey/timeline";

/** Seconds. When the reader is ahead of the film, it catches up in this time. */
const CATCH_UP = 1.2;

/**
 * A film that stands still while the page scrolls under it. The scroll position chooses the
 * step. The step chooses the text at once and lets the film play to that scene, so the
 * picture always ends on the scene of the text.
 */
export function Journey() {
	const ref = useRef<HTMLElement>(null);
	const range = useRef<ScrollTrigger>(null);
	/** True while a click on a step moves the page, so the scroll position does not choose the step. */
	const jumping = useRef(false);
	const [active, setActive] = useState(0);

	useGSAP(
		() => {
			const mm = gsap.matchMedia();
			mm.add({ moves: MOTION_OK, any: "all" }, (context) => {
				const film = buildFilm(ref.current as HTMLElement);
				let step = -1;
				let playing: gsap.core.Tween | undefined;

				const show = (next: number, cut = false) => {
					if (next === step) return;
					const label = `s${next}`;
					// Play at normal speed only from the scene just before this one.
					const inStep = film.time() >= (film.labels[`s${next - 1}`] ?? 0);
					step = next;
					playing?.kill();
					if (cut || !context.conditions?.moves) {
						film.pause(label);
						return;
					}
					const length = film.labels[label] - film.time();
					playing = film.tweenTo(label, {
						duration:
							inStep && length > 0
								? length
								: Math.min(Math.abs(length), CATCH_UP),
						ease: "none",
					});
				};
				const stepOf = (trigger: ScrollTrigger) =>
					Math.min(
						steps.length - 1,
						Math.floor(trigger.progress * steps.length),
					);

				range.current = ScrollTrigger.create({
					trigger: ".j-track",
					// The point where the sticky stage starts to stand still.
					start: () =>
						`top ${Number.parseFloat(getComputedStyle(ref.current?.querySelector(".j-stage") as Element).top)}`,
					end: "bottom bottom",
					onUpdate: (self) => {
						if (jumping.current) return;
						setActive(stepOf(self));
						if (step >= 0) show(stepOf(self));
					},
				});
				// The film starts when most of the picture is on screen, also after a reload further down.
				ScrollTrigger.create({
					trigger: ".j-panel",
					start: "top 65%",
					once: true,
					onEnter: () => {
						const now = stepOf(range.current as ScrollTrigger);
						setActive(now);
						show(now, now > 0);
					},
				});
				// Sections above can grow, for example with "Show all skills". Then every start point moves.
				let height = document.body.offsetHeight;
				const measure = gsap.delayedCall(0.15, () => ScrollTrigger.refresh());
				const watch = new ResizeObserver(() => {
					if (document.body.offsetHeight === height) return;
					height = document.body.offsetHeight;
					measure.restart(true);
				});
				watch.observe(document.body);
				return () => watch.disconnect();
			});
		},
		{ scope: ref },
	);

	function goTo(index: number) {
		const trigger = range.current;
		if (!trigger) return;
		const { start, end } = trigger;
		const top = Math.round(
			start + ((index + 0.5) / steps.length) * (end - start),
		);
		// The stage stands still, so the jump itself is invisible. Lenis can still be easing the
		// last turn of the wheel and pull the page back, so jump again until the page stays.
		let tries = 60;
		jumping.current = true;
		const jump = () => {
			const stays = Math.abs(window.scrollY - top) < 2;
			if (stays || tries-- === 0) {
				jumping.current = false;
				trigger.update();
				trigger.vars.onUpdate?.(trigger);
				return;
			}
			window.scrollTo({ top, behavior: "instant" });
			requestAnimationFrame(() => requestAnimationFrame(jump));
		};
		jump();
	}

	return (
		<section
			ref={ref}
			aria-labelledby="journey-title"
			className="mx-auto max-w-[88rem] px-4 pt-16 [--bar:3.55rem] [--head:5rem] sm:px-8 lg:[--head:0rem]"
		>
			<div className="j-track h-[calc(100svh+200svh)] lg:h-[calc(100svh+250svh)] noscript:h-auto">
				{/* On small screens the title slides under the menu before the stage stops. */}
				<div className="j-stage noscript:static noscript:h-auto sticky top-[calc(var(--bar)-var(--head))] flex h-[calc(100svh-var(--bar)-var(--tabbar)+var(--head))] flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-12">
					<div className="contents lg:block">
						<h2
							id="journey-title"
							className="display title order-1 h-(--head) shrink-0 lg:h-auto"
						>
							What happens after you press Enter
						</h2>
						<ol className="noscript:block relative order-3 flex justify-between pt-3 [--open:8rem] xl:[--open:7rem] sm:justify-start sm:gap-3 lg:mt-7 lg:block lg:pt-0 lg:pb-(--open)">
							{steps.map((step, index) => {
								const isActive = active === index;
								return (
									<li
										key={step.title}
										className={cx(
											"noscript:translate-y-0 lg:relative lg:transition-[translate] lg:duration-500 lg:ease-pen lg:motion-reduce:transition-none",
											index > active && "lg:translate-y-(--open)",
										)}
									>
										<h3>
											<button
												type="button"
												aria-current={isActive ? "step" : undefined}
												onClick={() => goTo(index)}
												className={cx(
													"flex min-h-11 items-center gap-4 text-left font-bold leading-tight transition-colors hover:text-pen lg:min-h-[min(3.4rem,7svh)] lg:text-[clamp(1.45rem,3.2svh,1.65rem)]",
													isActive ? "text-ink" : "text-ink-soft",
												)}
											>
												<span
													className={cx(
														"grid size-11 shrink-0 place-items-center rounded-full border-2 lg:size-10 lg:text-xl",
														isActive
															? "border-on-hi bg-hi text-on-hi"
															: "border-track bg-paper",
													)}
												>
													{index + 1}
												</span>
												<span className="noscript:not-sr-only sr-only lg:not-sr-only">
													{step.title}
												</span>
											</button>
										</h3>
										{/* Hidden steps stay in the page for screen readers. */}
										<div
											className={cx(
												"noscript:static noscript:opacity-100 absolute inset-x-0 top-[4.4rem] lg:top-full lg:left-14",
												isActive
													? "opacity-100 transition-opacity duration-300"
													: "pointer-events-none opacity-0",
											)}
										>
											<p
												aria-hidden
												className="noscript:hidden mb-1 font-bold text-xl leading-tight sm:text-2xl lg:hidden"
											>
												{step.title}
											</p>
											<p className="max-w-[52ch] lg:text-[clamp(1.2rem,2.5svh,1.35rem)] lg:text-ink-soft">
												{step.text}
											</p>
										</div>
									</li>
								);
							})}
						</ol>
					</div>
					<div className="j-panel order-2 -mx-4 h-[min(100vw,calc(100svh-var(--bar)-var(--tabbar)-15rem))] shrink-0 bg-sheet p-2 sm:mx-0 sm:rounded-xl lg:aspect-square lg:h-[min(calc(100svh-6.4rem),44vw,45rem)] lg:p-5">
						<Film className="size-full" />
					</div>
				</div>
			</div>
		</section>
	);
}
