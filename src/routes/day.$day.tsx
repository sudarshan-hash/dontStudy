import {
	createFileRoute,
	Link,
	notFound,
	useHydrated,
} from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { useRef } from "react";
import { buttonClass } from "#/components/ui/Button";
import { CodeBlock } from "#/components/ui/CodeBlock";
import { conceptBySlug } from "#/content/concepts";
import { days, getDay, partOf, weeks } from "#/content/plan";
import type { Day } from "#/content/types";
import { CheckRow } from "#/features/plan/CheckRow";
import { DayChecks } from "#/features/plan/DayChecks";
import { gsap, motionDuration, useGSAP } from "#/lib/gsap";
import {
	type Item,
	isDayDone,
	itemsOf,
	laterKey,
	openItems,
	tick,
	tinyKey,
	useProgress,
} from "#/lib/progress";

export const Route = createFileRoute("/day/$day")({
	validateSearch: (search: Record<string, unknown>): { tiny?: true } =>
		search.tiny === true || search.tiny === "true" ? { tiny: true } : {},
	loader: ({ params }) => {
		const day = getDay(params.day);
		if (!day) throw notFound();
		return { day };
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: loaderData
					? `Day ${loaderData.day.day}: ${loaderData.day.title} | dontStudy`
					: "dontStudy",
			},
		],
	}),
	component: DayPage,
});

/** The four steps of a day, in the order to do them. */
const steps: { kind: Item["kind"]; title: string; hint: string }[] = [
	{
		kind: "learn",
		title: "Learn",
		hint: "Read the lesson. Tick it when you can say it in your own words.",
	},
	{
		kind: "play",
		title: "Play",
		hint: "See the idea move before you write code.",
	},
	{
		kind: "build",
		title: "Build",
		hint: "This is the important part. Tick each step when it works.",
	},
	{
		kind: "explain",
		title: "Explain",
		hint: "Interviewers ask this. Say it out loud, then look at the answer.",
	},
];

function DayPage() {
	const { day } = Route.useLoaderData();
	// The ready HTML file is always the full day, so the 10-minute version waits for the browser.
	const hydrated = useHydrated();
	const tiny = Route.useSearch().tiny && hydrated;
	const navigate = Route.useNavigate();
	const { done } = useProgress();
	const complete = isDayDone(done, day);
	const week = weeks[day.week - 1];
	const part = partOf(day);
	const items = itemsOf(day);
	const next = days.find((item) => item.day === day.day + 1);
	const previous = days.find((item) => item.day === day.day - 1);

	return (
		<article key={day.day}>
			<header className="border-rule border-b">
				<div className="mx-auto grid max-w-[80rem] items-end gap-x-12 gap-y-5 px-4 pt-7 pb-7 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto]">
					<div>
						<p className="font-semibold">
							<Link
								to="/plan"
								hash={`week-${day.week}`}
								className="text-pen underline decoration-2 underline-offset-4 hover:text-ink"
							>
								Week {day.week}: {week.title}
							</Link>
						</p>
						<h1 className="display title mt-3 max-w-[26ch]">
							<span className="text-pen">Day {day.day}.</span> {day.title}
						</h1>
						{part && (
							<p className="mt-3">
								<span className="mark font-semibold">
									{part.topic}, part {part.part} of {part.of}
								</span>
							</p>
						)}
						<p className="mt-3 max-w-[62ch] text-lg">
							<strong>When you finish:</strong> {day.outcome}
						</p>
					</div>
					{complete ? (
						<Stamp />
					) : (
						<div className="lg:pb-1 lg:text-right">
							<DayChecks day={day} done={done} large />
							<p className="mt-2 text-ink-soft">
								{items.length - openItems(done, day).length} of {items.length}{" "}
								checks, about {day.minutes} minutes
							</p>
						</div>
					)}
				</div>
			</header>

			<div className="mx-auto max-w-[80rem] px-4 pt-7 sm:px-8">
				<fieldset className="inline-flex rounded-lg border-2 border-ink p-1">
					<legend className="sr-only">How much time do you have today?</legend>
					{[
						{ label: "Full day", small: false },
						{ label: "Only 10 minutes", small: true },
					].map((option) => (
						<label
							key={option.label}
							className="flex min-h-11 cursor-pointer items-center rounded-md px-4 font-semibold has-checked:bg-ink has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-pen has-focus-visible:outline-offset-4"
						>
							<input
								type="radio"
								name="mode"
								className="sr-only"
								checked={Boolean(tiny) === option.small}
								onChange={() =>
									navigate({
										search: option.small ? { tiny: true } : {},
										replace: true,
										resetScroll: false,
										viewTransition: false,
									})
								}
							/>
							{option.label}
						</label>
					))}
				</fieldset>
			</div>

			{tiny ? (
				<TinyDay day={day} ticked={Boolean(done[tinyKey(day)])} />
			) : (
				<div className="mx-auto max-w-[80rem] px-4 sm:px-8">
					{day.rest && <OpenThisWeek day={day} />}
					{steps.map((step) => {
						const own = items.filter((item) => item.kind === step.kind);
						if (own.length === 0) return null;
						const { title, hint } =
							day.rest && step.kind === "build"
								? {
										title: "Then stop",
										hint: "Two small things, and you are free.",
									}
								: step;
						return (
							<section
								key={step.kind}
								aria-labelledby={`step-${step.kind}`}
								className="grid gap-x-12 gap-y-3 border-rule border-b py-8 last:border-b-0 lg:grid-cols-[15rem_minmax(0,1fr)]"
							>
								<div className="lg:sticky lg:top-24 lg:self-start">
									<h2 id={`step-${step.kind}`} className="font-bold text-3xl">
										{title}
									</h2>
									<p className="mt-1 max-w-[42ch] text-ink-soft">{hint}</p>
								</div>
								<div className="min-w-0">
									<ul className="border-rule border-t">
										{own.map((item) => (
											<CheckRow
												key={item.key}
												item={item}
												checked={Boolean(done[item.key])}
											/>
										))}
									</ul>
									{step.kind === "build" && <BuildHelp day={day} />}
								</div>
							</section>
						);
					})}
				</div>
			)}

			<div className="mx-auto max-w-[80rem] px-4 pt-4 sm:px-8">
				{!complete && !day.rest && (
					<div className="rounded-xl bg-hi px-6 py-5 text-on-hi sm:flex sm:items-center sm:justify-between sm:gap-8">
						<p className="max-w-[62ch] text-lg">
							<strong>Not finished today? That is normal.</strong> Your ticks
							are saved, and this day waits for you tomorrow. If you are stuck,
							move on. It will be on your list at the end of the week.
						</p>
						{next && (
							<button
								type="button"
								className="mt-4 min-h-11 shrink-0 rounded-lg border-2 border-on-hi px-5 font-semibold hover:bg-on-hi hover:text-hi sm:mt-0"
								onClick={() => {
									tick(laterKey(day), true);
									navigate({
										params: { day: String(next.day) },
										search: {},
									});
								}}
							>
								Leave it for later
							</button>
						)}
					</div>
				)}
				<nav
					aria-label="Days"
					className="mt-8 flex flex-wrap items-center justify-between gap-4"
				>
					{previous ? (
						<Link
							to="/day/$day"
							params={{ day: String(previous.day) }}
							className={buttonClass("quiet")}
						>
							<ArrowLeft aria-hidden size={18} /> Day {previous.day}
						</Link>
					) : (
						<span />
					)}
					{next && (
						<Link
							to="/day/$day"
							params={{ day: String(next.day) }}
							className={buttonClass(complete ? "solid" : "quiet")}
						>
							Day {next.day}: {next.title} <ArrowRight aria-hidden size={18} />
						</Link>
					)}
				</nav>
			</div>
		</article>
	);
}

/** Code, links and older lessons for the building part. */
function BuildHelp({ day }: { day: Day }) {
	return (
		<>
			{day.code && (
				<div className="mt-7">
					<p className="mb-3">
						Type it yourself the first time. You remember what you type.
					</p>
					<CodeBlock {...day.code} />
				</div>
			)}
			{(day.review || day.links) && (
				<div className="mt-5 flex flex-wrap items-center gap-x-6">
					<h3 className="font-semibold">Stuck? Look here:</h3>
					{day.review?.map((slug) => (
						<Link
							key={slug}
							to="/concepts/$slug"
							params={{ slug }}
							className={buttonClass("quiet")}
						>
							{conceptBySlug[slug].title}
						</Link>
					))}
					{day.links?.map((link) => (
						<a
							key={link.href}
							href={link.href}
							target="_blank"
							rel="noreferrer"
							className={buttonClass("quiet")}
						>
							{link.label}
							<ExternalLink aria-hidden size={16} />
							<span className="sr-only">(opens in a new tab)</span>
						</a>
					))}
				</div>
			)}
		</>
	);
}

/** The low-energy version. It is a real step, but the day stays open. */
function TinyDay({ day, ticked }: { day: Day; ticked: boolean }) {
	return (
		<section
			aria-labelledby="tiny-title"
			className="mx-auto max-w-[80rem] px-4 py-8 sm:px-8"
		>
			<h2 id="tiny-title" className="font-bold text-3xl">
				Just this one thing
			</h2>
			<ul className="mt-4 max-w-[62rem] border-rule border-t">
				<CheckRow
					item={{ kind: "build", key: tinyKey(day), text: day.tiny }}
					checked={ticked}
				/>
			</ul>
			<p aria-live="polite" className="mt-4 max-w-[62ch] text-lg">
				{ticked
					? "Well done. You kept going on a hard day. The full day waits for you tomorrow."
					: "The full day stays open, so you can finish it when you have energy."}
			</p>
		</section>
	);
}

/** On a catch-up day: what is still open in this week. */
function OpenThisWeek({ day }: { day: Day }) {
	const { done } = useProgress();
	const open = days.filter(
		(item) => item.week === day.week && !item.rest && !isDayDone(done, item),
	);
	return (
		<section
			aria-labelledby="open-title"
			className="grid gap-x-12 gap-y-3 border-rule border-b py-8 lg:grid-cols-[15rem_minmax(0,1fr)]"
		>
			<div>
				<h2 id="open-title" className="font-bold text-3xl">
					Still open
				</h2>
				<p className="mt-1 text-ink-soft">
					Choose one. You don't have to finish all of them.
				</p>
			</div>
			{open.length === 0 ? (
				<p className="font-hand text-2xl text-tick">
					Nothing. This week is complete. Go and rest.
				</p>
			) : (
				<ul className="border-rule border-t">
					{open.map((item) => (
						<li key={item.day} className="border-rule border-b">
							<Link
								to="/day/$day"
								params={{ day: String(item.day) }}
								className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-3"
							>
								<span className="font-semibold text-lg">
									<span className="sweep">
										Day {item.day}: {item.title}
									</span>
								</span>
								<span className="flex items-center gap-4">
									<DayChecks day={item} done={done} />
									<span className="text-ink-soft tabular-nums">
										{openItems(done, item).length} left
									</span>
								</span>
							</Link>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}

/** A teacher's stamp that lands on the page when the day is complete. */
function Stamp() {
	const ref = useRef<HTMLParagraphElement>(null);
	useGSAP(() => {
		gsap.from(ref.current, {
			scale: 2.4,
			rotate: 8,
			autoAlpha: 0,
			ease: "power4.in",
			duration: motionDuration(0.35),
		});
	});
	return (
		<p
			ref={ref}
			className="inline-block -rotate-6 justify-self-start rounded-lg border-4 border-tick px-5 py-1 font-extrabold text-4xl text-tick"
		>
			Done
		</p>
	);
}
