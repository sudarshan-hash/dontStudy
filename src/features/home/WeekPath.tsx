import { Link } from "@tanstack/react-router";
import { Reveal } from "#/components/motion/Reveal";
import { days, weeks } from "#/content/plan";

/** The whole plan on one screen: what you learn and what you build in each week. */
export function WeekPath() {
	return (
		<section
			aria-labelledby="weeks-title"
			className="mx-auto max-w-[88rem] px-4 pt-16 sm:px-8 sm:pt-20"
		>
			<Reveal>
				<h2 id="weeks-title" data-reveal className="display title">
					Six weeks, from first prompt to agent
				</h2>
				<ol className="mt-7 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
					{weeks.map((week) => {
						const own = days.filter((day) => day.week === week.week);
						return (
							<li
								key={week.week}
								data-reveal
								className="border-ink border-t-2 pt-4"
							>
								<h3 className="flex items-baseline gap-3 font-bold text-2xl">
									<span aria-hidden className="display text-5xl text-pen">
										{week.week}
									</span>
									<Link
										to="/plan"
										hash={`week-${week.week}`}
										className="hover:text-pen"
									>
										<span className="sr-only">Week {week.week}: </span>
										<span className="sweep">{week.title}</span>
									</Link>
								</h3>
								<p className="mt-2 text-lg leading-snug">{week.learn}</p>
								<p className="mt-1 text-ink-soft">
									<strong className="text-ink">You build:</strong> {week.build}
								</p>
								<ul
									aria-label={`Lessons in days ${own[0].day} to ${own[own.length - 1].day}`}
									className="mt-3 flex flex-wrap gap-2"
								>
									{week.tools.map((tool) => (
										<li key={tool.name}>
											<Link
												to="/concepts/$slug"
												params={{ slug: tool.concept }}
												className="flex min-h-10 items-center rounded-lg border-2 border-ink bg-sheet px-2.5 font-semibold hover:bg-hi hover:text-on-hi"
											>
												{tool.name}
											</Link>
										</li>
									))}
								</ul>
							</li>
						);
					})}
				</ol>
			</Reveal>
		</section>
	);
}
