import { ExternalLink } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Reveal } from "#/components/motion/Reveal";
import { Button } from "#/components/ui/Button";
import { SourceList } from "#/components/ui/SourceList";
import { jobSources, jobs, jobsCheckedOn, rankedSkills } from "#/content/jobs";
import { gsap, motionDuration, useGSAP } from "#/lib/gsap";
import { learnKey, useProgress } from "#/lib/progress";
import { columns, JobChart } from "./JobChart";

const FIRST = 8;
const top = rankedSkills.slice(0, FIRST);

export function JobSkills() {
	const [all, setAll] = useState(false);
	/** The job that stays open. The select, the text and the chart all read this one value. */
	const [pinned, setPinned] = useState<number | null>(null);
	const { done } = useProgress();
	const selectId = useId();
	const select = useRef<HTMLSelectElement>(null);
	const bar = useRef<HTMLDivElement>(null);
	const stamp = useRef<HTMLSpanElement>(null);
	const job = pinned === null ? null : columns[pinned];
	const rows = all ? rankedSkills : top;
	const asked = job
		? rankedSkills.filter((skill) => job.needs.has(skill.key))
		: rankedSkills;
	const learned = asked.filter((skill) => done[learnKey(skill.concept)]).length;

	useGSAP(
		() => {
			if (stamp.current)
				gsap.from(stamp.current, {
					scale: 2.2,
					autoAlpha: 0,
					rotation: 12,
					duration: motionDuration(0.4),
					ease: "back.out(2)",
				});
		},
		{ dependencies: [pinned], revertOnUpdate: true },
	);

	return (
		<section
			aria-labelledby="jobs-title"
			className="mx-auto max-w-[88rem] px-4 pt-16 sm:px-8 sm:pt-20"
		>
			<Reveal>
				<h2 id="jobs-title" data-reveal className="display title">
					What {jobs.length} real job posts ask for
				</h2>
				<p data-reveal className="mt-3 max-w-[70ch] text-lg">
					AI engineer jobs in India, read on {jobsCheckedOn}. Every skill has a
					lesson here.
				</p>
			</Reveal>

			<div className="@container mt-3">
				<div
					ref={bar}
					className="z-10 grid items-center gap-x-8 gap-y-2 border-ink border-b-2 bg-paper py-2 @3xl:grid-cols-[auto_minmax(0,1fr)_auto] lg:sticky lg:top-[3.5rem] lg:-mx-2 lg:px-2"
				>
					<label
						htmlFor={selectId}
						className="flex flex-wrap items-center gap-x-3 font-semibold"
					>
						Look inside one job
						<select
							ref={select}
							id={selectId}
							value={pinned ?? ""}
							onChange={(event) =>
								setPinned(
									event.target.value ? Number(event.target.value) : null,
								)
							}
							className="min-h-11 w-full rounded-lg @3xl:w-64 border-2 border-track bg-sheet px-3 font-normal"
						>
							<option value="">All {jobs.length} jobs</option>
							{columns.map((item, index) => (
								<option key={item.href + item.company} value={index}>
									{item.company}, {item.place}
								</option>
							))}
						</select>
					</label>
					<div aria-live="polite" className="@3xl:min-h-13 min-h-24">
						{job ? (
							<p className="font-bold text-lg leading-snug">
								{[job.company, job.place, job.years].filter(Boolean).join(", ")}
							</p>
						) : (
							<p className="font-bold text-lg leading-snug">
								<span className="pointer-coarse:hidden">
									Point at a dot to read it. Click to pin its job.
								</span>
								<span className="hidden pointer-coarse:inline">
									Tap a dot to read it. Tap again to close it.
								</span>
							</p>
						)}
						<p>
							{job
								? `It names ${asked.length} of ${rankedSkills.length} skills.`
								: `Each column is one job. Together they name ${asked.length} skills.`}{" "}
							You have learned {learned} of them.{" "}
							{job && (
								<a
									href={job.href}
									target="_blank"
									rel="noreferrer"
									className="inline-flex items-center gap-1 font-semibold text-pen underline underline-offset-4"
								>
									Read the post
									<ExternalLink aria-hidden size={15} />
								</a>
							)}
						</p>
					</div>
					{job && (
						<div className="hidden @3xl:flex items-center gap-4">
							<span
								ref={stamp}
								className="-rotate-4 rounded-md border-3 border-red px-2 font-extrabold text-lg text-red leading-snug"
							>
								Pinned
							</span>
							<Button
								tone="quiet"
								onClick={() => {
									setPinned(null);
									select.current?.focus();
								}}
							>
								Let go
							</Button>
						</div>
					)}
				</div>

				<JobChart
					rows={rows}
					pinned={pinned}
					onPin={setPinned}
					done={done}
					bar={bar}
				/>
				<Button
					tone="outline"
					className="mt-6"
					aria-expanded={all}
					onClick={() => setAll(!all)}
				>
					{all ? "Show fewer skills" : `Show all ${rankedSkills.length} skills`}
				</Button>
			</div>

			<div className="mt-6 max-w-[80ch]">
				<p className="text-lg">
					<strong>Read these numbers with care.</strong> We searched with the
					words LangChain and LangGraph, so both look bigger here. In a wider
					count, 8 of 30 jobs name one of them. Python, cloud, RAG and agents
					are high in both counts.
				</p>
				<details className="mt-2">
					<summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-pen underline decoration-2 underline-offset-4">
						How we counted
					</summary>
					<div className="space-y-3 pb-2">
						<p>
							For 10 of the {jobs.length} posts we could read only the list of
							tools. That is why Python looks small.
						</p>
						<p>
							Experience in the wider count: 0 to 2 years is enough for 3 jobs,
							3 to 4 years for 6, and 16 want 5 years or more. Five don't say.
						</p>
						<SourceList sources={jobSources} />
					</div>
				</details>
			</div>
		</section>
	);
}
