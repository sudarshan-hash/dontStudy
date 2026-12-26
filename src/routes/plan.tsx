import { createFileRoute, Link } from "@tanstack/react-router";
import { Page, PageHeader } from "#/components/layout/PageHeader";
import { days, partOf, weeks } from "#/content/plan";
import { DayChecks } from "#/features/plan/DayChecks";
import { Pace } from "#/features/plan/Pace";
import { ProgressSheet } from "#/features/plan/ProgressSheet";
import { Today } from "#/features/plan/Today";
import { cx } from "#/lib/cx";
import {
	isDayDone,
	isForLater,
	itemsOf,
	openItems,
	useProgress,
} from "#/lib/progress";

export const Route = createFileRoute("/plan")({
	head: () => ({ meta: [{ title: "The 42-day plan | dontStudy" }] }),
	component: Plan,
});

function Plan() {
	const { done, today } = useProgress();
	return (
		<Page>
			<div className="grid items-start gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,1fr)_25rem]">
				<div>
					<PageHeader title="Your 42-day plan">
						<p>
							From your first LLM call to an agent that is online. One plan day
							is about one hour. Big topics take two days. Need more time? The
							day stays open until every box is ticked.
						</p>
					</PageHeader>
					<Pace />
				</div>
				<div className="lg:pt-10">
					<ProgressSheet />
				</div>
			</div>
			<div className="mt-8">
				<Today />
			</div>
			{weeks.map((week) => {
				const own = days.filter((day) => day.week === week.week);
				const total = own.reduce((sum, day) => sum + itemsOf(day).length, 0);
				const open = own.reduce(
					(sum, day) => sum + openItems(done, day).length,
					0,
				);
				return (
					<section
						key={week.week}
						id={`week-${week.week}`}
						aria-labelledby={`week-${week.week}-title`}
						className="scroll-mt-20 pt-14"
					>
						<div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
							<div>
								<h2
									id={`week-${week.week}-title`}
									className="font-bold text-3xl sm:text-4xl"
								>
									Week {week.week}: {week.title}
								</h2>
								<p className="mt-2 max-w-[70ch] text-lg">
									{week.learn} You build: {lowerFirst(week.build)}
								</p>
							</div>
							<p className="font-semibold tabular-nums">
								{total - open} of {total} checks
							</p>
						</div>
						<div aria-hidden className="mt-3 h-1.5 rounded-full bg-rule">
							<div
								className="h-full rounded-full bg-tick transition-[width] duration-300"
								style={{ width: `${((total - open) / total) * 100}%` }}
							/>
						</div>
						<ol>
							{own.map((day) => {
								const complete = isDayDone(done, day);
								const left = openItems(done, day).length;
								const part = partOf(day);
								return (
									<li key={day.day} className="border-rule border-b">
										<Link
											to="/day/$day"
											params={{ day: String(day.day) }}
											className="grid grid-cols-[2.75rem_minmax(0,1fr)] items-center gap-x-4 gap-y-2 py-3 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto_6.5rem]"
										>
											<span
												aria-hidden
												className="display text-3xl text-pen tabular-nums sm:text-4xl"
											>
												{day.day}
											</span>
											<span>
												<span className="font-bold text-xl leading-snug">
													<span className="sr-only">Day {day.day}: </span>
													<span className="sweep">{day.title}</span>
												</span>
												{part && (
													<span className="block font-semibold text-pen sm:ml-3 sm:inline">
														{part.topic}, part {part.part} of {part.of}
													</span>
												)}
												<span className="block text-ink-soft">
													{day.outcome}
												</span>
											</span>
											<span className="col-start-2 sm:col-start-3">
												<DayChecks day={day} done={done} />
												<span className="sr-only">
													{itemsOf(day).length - left} of {itemsOf(day).length}{" "}
													checks done
												</span>
											</span>
											<span
												className={cx(
													"col-start-2 font-semibold sm:col-start-4 sm:text-right",
													complete ? "text-tick" : "text-ink-soft",
												)}
											>
												{complete ? (
													"Done"
												) : day.day === today.day ? (
													<span className="mark">Today</span>
												) : isForLater(done, day) ? (
													<span className="text-red">For later</span>
												) : (
													`${day.minutes} min`
												)}
											</span>
										</Link>
									</li>
								);
							})}
						</ol>
					</section>
				);
			})}
		</Page>
	);
}

function lowerFirst(text: string) {
	return text[0].toLowerCase() + text.slice(1);
}
