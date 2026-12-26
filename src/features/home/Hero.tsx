import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { buttonClass } from "#/components/ui/Button";
import { gsap, MOTION_OK, SplitText, useGSAP } from "#/lib/gsap";
import { useProgress } from "#/lib/progress";
import { SkillPile } from "./SkillPile";

export function Hero() {
	const ref = useRef<HTMLElement>(null);
	const { today, finished } = useProgress();
	const [introDone, setIntroDone] = useState(false);

	useGSAP(
		() => {
			const mm = gsap.matchMedia();
			mm.add(MOTION_OK, () => {
				const split = SplitText.create(".hero-line", {
					type: "chars",
					mask: "chars",
					charsClass: "hero-char",
					aria: "none",
				});
				gsap
					.timeline({ defaults: { ease: "power4.out" } })
					.set("[data-intro]", { autoAlpha: 1 })
					.from(split.chars, { yPercent: 125, duration: 0.8, stagger: 0.025 })
					.from(
						".hero-strike",
						{ drawSVG: "0%", duration: 0.45, ease: "power2.in" },
						"+=0.15",
					)
					.from(
						".hero-build-mark",
						{ scaleX: 0, duration: 0.6, ease: "power3.inOut" },
						"+=0.05",
					)
					.from(
						".hero-build-text",
						{ fontStretch: "75%", autoAlpha: 0, duration: 0.7 },
						"<0.15",
					)
					.from(
						".hero-rest",
						{ y: 24, autoAlpha: 0, stagger: 0.09, duration: 0.6 },
						"<0.3",
					)
					.from(
						".hero-sticker",
						{ scale: 0.6, autoAlpha: 0, stagger: 0.025, duration: 0.35 },
						"<",
					)
					.call(() => setIntroDone(true));
				return () => split.revert();
			});
		},
		{ scope: ref },
	);

	return (
		<section
			ref={ref}
			className="ruled relative overflow-clip border-rule border-b"
		>
			<div
				aria-hidden
				className="absolute inset-y-0 left-6 hidden w-0.5 bg-red/50 sm:left-[4.5rem] sm:block"
			/>
			<div className="relative mx-auto max-w-[88rem] px-4 pt-10 pb-10 [--title:clamp(4rem,min(19.5vw,19.5svh),13rem)] sm:pr-8 sm:pl-28">
				<h1 className="display h-[round(up,calc(var(--title)*2.06),2.5rem)] text-(length:--title)">
					<span className="sr-only">Don't study. Build.</span>
					<span aria-hidden data-intro className="block whitespace-nowrap">
						<span className="hero-line inline-block">Don't</span>{" "}
						<span className="relative inline-block">
							<span className="hero-line inline-block">study</span>
							<svg
								viewBox="0 0 400 60"
								preserveAspectRatio="none"
								className="absolute top-[42%] left-[-3%] h-[26%] w-[106%] text-red"
								aria-hidden="true"
							>
								<path
									className="hero-strike"
									d="M6 38 C 70 14, 150 46, 214 26 S 330 12, 394 30"
									fill="none"
									stroke="currentColor"
									strokeWidth="9"
									strokeLinecap="round"
								/>
							</svg>
						</span>
					</span>
					<span
						aria-hidden
						data-intro
						className="relative mt-[0.06em] inline-block px-[0.12em]"
					>
						<span className="hero-build-mark absolute inset-x-0 top-[0.06em] bottom-[-0.02em] origin-left -rotate-1 rounded-[0.08em] bg-hi" />
						<span
							className="hero-build-text relative inline-block text-on-hi"
							style={{ fontStretch: "110%" }}
						>
							Build.
						</span>
					</span>
				</h1>
				{/* The title height and this line height keep the text on the notebook lines. */}
				<div data-intro className="relative top-2 max-w-[35rem]">
					<p className="hero-rest text-pretty text-[1.3rem] leading-[2.5rem] sm:text-[1.4rem]">
						Get ready for AI Engineer and Agentic AI jobs. Learn LLMs, RAG,
						agents, LangGraph and deployment by building them, one hour a day.
					</p>
					<div className="hero-rest mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
						<Link
							to="/day/$day"
							params={{ day: String(today.day) }}
							className={buttonClass("solid", "min-h-13 px-7 text-lg")}
						>
							{finished === 0 ? "Start day 1" : `Continue day ${today.day}`}
							<ArrowRight aria-hidden size={20} />
						</Link>
						<Link
							to="/plan"
							className={buttonClass("outline", "min-h-13 bg-paper")}
						>
							See the 42-day plan
						</Link>
					</div>
					<p className="hero-rest mt-5 w-fit origin-left -rotate-2 font-hand text-2xl text-red leading-snug">
						Roz ek ghanta. Thak gaye? Sirf 10 minute.
					</p>
				</div>
				<p
					data-intro
					className="hero-rest absolute top-16 right-8 hidden w-[14rem] rotate-2 font-hand text-2xl text-pen leading-snug motion-safe:xl:pointer-fine:block"
				>
					Job posts ask for these. Throw them, or click one to learn it.
				</p>
				<SkillPile fall={introDone} />
			</div>
		</section>
	);
}
