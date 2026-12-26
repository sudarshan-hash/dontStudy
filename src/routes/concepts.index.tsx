import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { Page, PageHeader } from "#/components/layout/PageHeader";
import { Reveal } from "#/components/motion/Reveal";
import { concepts } from "#/content/concepts";
import { learnedOn, weeks } from "#/content/plan";
import { learnKey, useProgress } from "#/lib/progress";

export const Route = createFileRoute("/concepts/")({
	head: () => ({ meta: [{ title: "Concepts | dontStudy" }] }),
	component: Concepts,
});

function Concepts() {
	const { done } = useProgress();
	return (
		<Page>
			<PageHeader title={`${concepts.length} lessons`}>
				<p>
					Each page has a simple explanation, the mistakes people make, and an
					interview question. The plan sends you to each one on the right day.
				</p>
			</PageHeader>
			{weeks.map((week) => (
				<section
					key={week.week}
					aria-labelledby={`group-${week.week}`}
					className="border-ink border-t-2 py-10"
				>
					<Reveal className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
						<h2
							id={`group-${week.week}`}
							className="self-start font-bold text-2xl lg:sticky lg:top-24"
						>
							{week.title}
							<span className="block font-normal text-ink-soft text-lg">
								Week {week.week}
							</span>
						</h2>
						<ul className="grid gap-x-12 sm:grid-cols-2">
							{concepts
								.filter((concept) => learnedOn(concept.slug).week === week.week)
								.map((concept) => (
									<li
										key={concept.slug}
										data-reveal
										className="border-rule border-b"
									>
										<Link
											to="/concepts/$slug"
											params={{ slug: concept.slug }}
											className="block h-full py-5"
										>
											<span className="font-bold text-2xl">
												<span className="sweep">{concept.title}</span>
												{done[learnKey(concept.slug)] && (
													<>
														<Check
															aria-hidden
															size={22}
															strokeWidth={3}
															className="ml-2 inline-block text-tick"
														/>
														<span className="sr-only">, learned</span>
													</>
												)}
											</span>
											<span className="mt-1 block text-ink-soft">
												{concept.short}
											</span>
										</Link>
									</li>
								))}
						</ul>
					</Reveal>
				</section>
			))}
		</Page>
	);
}
