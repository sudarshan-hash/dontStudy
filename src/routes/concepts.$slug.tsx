import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { buttonClass } from "#/components/ui/Button";
import { CodeBlock } from "#/components/ui/CodeBlock";
import { SourceList } from "#/components/ui/SourceList";
import { conceptBySlug, concepts } from "#/content/concepts";
import { learnedOn } from "#/content/plan";
import { labMeta } from "#/features/labs/meta";
import { PlayLinks } from "#/features/labs/PlayLinks";
import { learnKey, tick, useProgress } from "#/lib/progress";

export const Route = createFileRoute("/concepts/$slug")({
	loader: ({ params }) => {
		const concept = concepts.find((item) => item.slug === params.slug);
		if (!concept) throw notFound();
		return { concept };
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: loaderData
					? `${loaderData.concept.title} | dontStudy`
					: "dontStudy",
			},
		],
	}),
	component: ConceptPage,
});

function ConceptPage() {
	const { concept } = Route.useLoaderData();
	const index = concepts.findIndex((item) => item.slug === concept.slug);
	const previous = concepts[index - 1];
	const next = concepts[index + 1];
	const toys = labMeta.filter(
		(item) => item.slug === concept.lab || item.concept === concept.slug,
	);
	const day = learnedOn(concept.slug);
	const { done } = useProgress();
	const learned = Boolean(done[learnKey(concept.slug)]);

	return (
		<article className="mx-auto max-w-[88rem] px-4 sm:px-8">
			<header className="pt-6 pb-8">
				<Link to="/concepts" className={buttonClass("quiet")}>
					All concepts
				</Link>
				<h1 className="display page-title mt-2 max-w-[20ch]">
					{concept.title}
				</h1>
				<p className="mt-4 max-w-[56ch] text-xl sm:text-2xl">{concept.short}</p>
			</header>
			<div className="grid gap-x-20 gap-y-14 lg:grid-cols-[minmax(0,1fr)_20rem]">
				<div className="min-w-0 space-y-14">
					<div>
						<p className="max-w-[44ch] font-hand text-2xl text-pen leading-snug sm:text-[1.7rem]">
							{concept.analogy}
						</p>
						<div className="mt-8 max-w-[65ch] space-y-5 text-lg">
							{concept.body.map((paragraph) => (
								<p key={paragraph}>{paragraph}</p>
							))}
						</div>
					</div>
					{concept.code && <CodeBlock {...concept.code} />}
					<section aria-labelledby="mistakes">
						<h2 id="mistakes" className="font-bold text-3xl">
							Common mistakes
						</h2>
						<ul className="mt-5 max-w-[70ch] space-y-6 text-lg">
							{concept.mistakes.map((mistake) => (
								<li key={mistake.wrong}>
									<p className="flex gap-3 text-red">
										<X
											aria-hidden
											className="mt-1 shrink-0"
											size={20}
											strokeWidth={3}
										/>
										<span>
											<span className="sr-only">Mistake: </span>
											{mistake.wrong}
										</span>
									</p>
									<p className="mt-1 flex gap-3">
										<Check
											aria-hidden
											className="mt-1 shrink-0 text-tick"
											size={20}
											strokeWidth={3}
										/>
										<span>
											<span className="sr-only">Better: </span>
											{mistake.right}
										</span>
									</p>
								</li>
							))}
						</ul>
					</section>
					<section aria-labelledby="interview">
						<h2 id="interview" className="font-bold text-3xl">
							In an interview
						</h2>
						<div className="mt-4 max-w-[70ch] border-rule border-t">
							{concept.interview.map((item) => (
								<details key={item.q} className="group border-rule border-b">
									<summary className="cursor-pointer py-4 font-semibold text-xl marker:text-pen">
										{item.q}
									</summary>
									<p className="pb-5 text-lg">{item.a}</p>
								</details>
							))}
						</div>
					</section>
					<div className="rounded-xl border-2 border-ink bg-sheet px-6 py-5">
						<label className="flex cursor-pointer items-start gap-4 text-xl">
							<input
								type="checkbox"
								className="mt-0.5 size-7 shrink-0 accent-tick"
								checked={learned}
								onChange={() => tick(learnKey(concept.slug), !learned)}
							/>
							<span>
								<strong>I can explain this in my own words</strong>
								<span className="block text-base text-ink-soft">
									It ticks the lesson in your plan.
								</span>
							</span>
						</label>
						<Link
							to="/day/$day"
							params={{ day: String(day.day) }}
							className={buttonClass("quiet", "mt-2 ml-11")}
						>
							Back to day {day.day}: {day.title}
						</Link>
					</div>
				</div>
				<aside
					aria-label="Summary and links"
					className="space-y-10 self-start lg:sticky lg:top-24"
				>
					<div className="rounded-xl bg-hi p-6 text-on-hi">
						<h2 className="font-bold text-xl">Remember this</h2>
						<ul className="mt-3 list-disc space-y-2 pl-5">
							{concept.keyPoints.map((point) => (
								<li key={point}>{point}</li>
							))}
						</ul>
					</div>
					<PlayLinks items={toys} />
					<div>
						<h2 className="font-bold text-xl">Goes together with</h2>
						<ul className="mt-2">
							{concept.related.map((slug) => (
								<li key={slug}>
									<Link
										to="/concepts/$slug"
										params={{ slug }}
										className="inline-flex min-h-11 items-center font-semibold text-pen underline decoration-2 underline-offset-4 hover:text-ink"
									>
										{conceptBySlug[slug].title}
									</Link>
								</li>
							))}
						</ul>
					</div>
					<SourceList sources={concept.sources} />
				</aside>
			</div>
			<nav
				aria-label="Concepts"
				className="mt-20 flex flex-wrap justify-between gap-4 border-rule border-t pt-6"
			>
				{previous ? (
					<Link
						to="/concepts/$slug"
						params={{ slug: previous.slug }}
						className={buttonClass("quiet")}
					>
						<ArrowLeft aria-hidden size={18} /> {previous.title}
					</Link>
				) : (
					<span />
				)}
				{next && (
					<Link
						to="/concepts/$slug"
						params={{ slug: next.slug }}
						className={buttonClass("quiet")}
					>
						{next.title} <ArrowRight aria-hidden size={18} />
					</Link>
				)}
			</nav>
		</article>
	);
}
