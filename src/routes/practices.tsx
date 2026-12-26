import { createFileRoute } from "@tanstack/react-router";
import { Page, PageHeader } from "#/components/layout/PageHeader";
import { Reveal } from "#/components/motion/Reveal";
import { SourceList } from "#/components/ui/SourceList";
import { practices } from "#/content/practices";

export const Route = createFileRoute("/practices")({
	head: () => ({ meta: [{ title: "Best practices | dontStudy" }] }),
	component: Practices,
});

const groups = [...new Set(practices.map((practice) => practice.group))];

function Practices() {
	return (
		<Page>
			<PageHeader title="Habits of good AI engineers">
				<p>
					Taken mainly from Chip Huyen's book AI Engineering. Use this page as a
					checklist before you show your project to anyone.
				</p>
			</PageHeader>
			{groups.map((group) => (
				<section
					key={group}
					aria-labelledby={`group-${group}`}
					className="border-ink border-t-2 py-10"
				>
					<Reveal className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
						<h2
							id={`group-${group}`}
							className="self-start font-bold text-2xl lg:sticky lg:top-24"
						>
							{group}
						</h2>
						<div className="space-y-12">
							{practices
								.filter((practice) => practice.group === group)
								.map((practice) => (
									<section
										key={practice.id}
										data-reveal
										aria-labelledby={practice.id}
										className="grid gap-x-12 gap-y-4 md:grid-cols-2"
									>
										<div>
											<h3
												id={practice.id}
												className="font-bold text-2xl sm:text-3xl"
											>
												{practice.title}
											</h3>
											<p className="mt-3 text-ink-soft text-lg">
												{practice.why}
											</p>
										</div>
										<div>
											<ul className="list-disc space-y-2 pl-5 text-lg marker:text-red">
												{practice.how.map((step) => (
													<li key={step}>{step}</li>
												))}
											</ul>
											<div className="mt-4">
												<SourceList sources={practice.sources} />
											</div>
										</div>
									</section>
								))}
						</div>
					</Reveal>
				</section>
			))}
		</Page>
	);
}
