import { Link } from "@tanstack/react-router";
import { Check, Pin } from "lucide-react";
import {
	type FocusEvent,
	type KeyboardEvent,
	type MouseEvent,
	memo,
	type PointerEvent,
	type RefObject,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { jobs, needsOf, rankedSkills } from "#/content/jobs";
import { cx } from "#/lib/cx";
import { learnKey, type useProgress } from "#/lib/progress";
import { createJobMotion, type JobMotion, type Spot } from "./jobMotion";

type Skill = (typeof rankedSkills)[number];
type Done = ReturnType<typeof useProgress>["done"];

/** One dot column for each job. The job that asks for the most is on the left. */
export const columns = jobs
	.map((job) => ({ ...job, needs: needsOf(job) }))
	.sort((a, b) => b.needs.size - a.needs.size);

const useBrowserLayoutEffect =
	typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * The dots. Hovering changes only attributes and transforms, never the table itself:
 * `data-hot` marks the row and the dot under the pointer, `data-on` the active job,
 * and `data-need` says what the active job wants from a row.
 */
export function JobChart({
	rows,
	pinned,
	onPin,
	done,
	bar,
}: {
	rows: Skill[];
	pinned: number | null;
	onPin: (job: number | null) => void;
	done: Done;
	bar: RefObject<HTMLElement | null>;
}) {
	const root = useRef<HTMLDivElement>(null);
	const motion = useRef<JobMotion | null>(null);
	const pointerX = useRef(0);
	const dismissed = useRef("");
	const [spot, setSpot] = useState<Spot | null>(null);
	const active = pinned ?? spot?.col ?? null;
	const before = useRef({ active, row: -1 });

	useBrowserLayoutEffect(() => {
		if (!root.current) return;
		motion.current = createJobMotion(root.current, bar.current);
		return () => motion.current?.stop();
	}, [bar]);

	useBrowserLayoutEffect(() => {
		const box = root.current;
		const move = motion.current;
		if (!box || !move) return;
		box.toggleAttribute("data-focus", active !== null || spot !== null);
		box.querySelectorAll("tbody tr").forEach((tr, row) => {
			const hot = row === spot?.row;
			tr.toggleAttribute("data-hot", hot);
			if (active === null) tr.removeAttribute("data-need");
			else
				tr.setAttribute(
					"data-need",
					columns[active].needs.get(rows[row].key) ?? "no",
				);
			tr.querySelectorAll("[data-job]").forEach((cell, col) => {
				cell.toggleAttribute("data-on", col === active);
				cell.toggleAttribute("data-hot", hot && col === spot?.col);
			});
		});

		move.follow(active);
		move.point(spot);
		const last = before.current;
		const row = spot && spot.col === null ? spot.row : -1;
		if (active !== null && active !== last.active) move.runColumn(active, spot);
		else if (row >= 0 && row !== last.row) move.runRow(row);
		else if (active === null && row < 0) move.stopWave();
		before.current = { active, row };
		move.swell(spot, pointerX.current);
	}, [active, spot, rows]);

	// The strip has a fixed size, so it must follow the window.
	useEffect(() => {
		if (!root.current) return;
		const watch = new ResizeObserver(() =>
			motion.current?.follow(active, false),
		);
		watch.observe(root.current);
		return () => watch.disconnect();
	}, [active]);

	useEffect(() => {
		if (!spot && pinned === null) return;
		const onKey = (event: globalThis.KeyboardEvent) => {
			if (event.key !== "Escape") return;
			dismissed.current = keyOf(spot);
			setSpot(null);
			onPin(null);
		};
		// A finger never leaves the chart, so a tap somewhere else closes the card.
		const onDown = (event: globalThis.PointerEvent) => {
			if (!root.current?.contains(event.target as Node)) setSpot(null);
		};
		document.addEventListener("keydown", onKey);
		document.addEventListener("pointerdown", onDown);
		return () => {
			document.removeEventListener("keydown", onKey);
			document.removeEventListener("pointerdown", onDown);
		};
	}, [spot, pinned, onPin]);

	function follow(event: PointerEvent) {
		if (event.pointerType === "touch") return;
		const next = spotAt(event.target as Element);
		if (!next) return;
		pointerX.current = event.clientX;
		if (keyOf(next) === dismissed.current) return;
		dismissed.current = "";
		if (keyOf(next) === keyOf(spot)) motion.current?.swell(spot, event.clientX);
		else setSpot(next);
	}

	function press(event: MouseEvent) {
		const next = spotAt(event.target as Element);
		if (!next || next.col === null) return;
		pointerX.current = event.clientX;
		const release = next.col === pinned;
		const finger =
			(event.nativeEvent as globalThis.PointerEvent).pointerType === "touch";
		dismissed.current = "";
		setSpot(release && finger ? null : next);
		onPin(release ? null : next.col);
		if (!release) requestAnimationFrame(() => motion.current?.stamp());
	}

	/** On a focused skill name, left and right walk through the jobs. */
	function walk(event: KeyboardEvent) {
		const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
		const row = spotAt(event.target as Element)?.row;
		if (!step || row === undefined) return;
		event.preventDefault();
		const col =
			pinned === null
				? step > 0
					? 0
					: columns.length - 1
				: Math.min(Math.max(pinned + step, 0), columns.length - 1);
		onPin(col);
		aim(row, col);
	}
	function focus(event: FocusEvent) {
		const at = spotAt(event.target);
		if (at && event.target.matches(":focus-visible")) aim(at.row, pinned);
	}
	function aim(row: number, col: number | null) {
		if (col !== null) {
			const cell = root.current?.querySelector(`tbody [data-job="${col}"]`);
			const box = cell?.getBoundingClientRect();
			if (box) pointerX.current = box.left + box.width / 2;
		}
		setSpot({ row, col });
	}

	return (
		<div ref={root} className="group/chart relative isolate">
			<div
				data-part="band"
				aria-hidden
				className={cx(
					"-z-10 invisible absolute top-0 left-0 rounded-lg border-2 bg-sheet @max-3xl:hidden",
					pinned === null ? "border-transparent" : "border-ink",
				)}
			/>
			<div
				data-part="disc"
				aria-hidden
				className="-z-10 invisible absolute top-0 left-0 size-6 rounded-full bg-hi @3xl:size-10"
			/>
			{/* biome-ignore lint/a11y/noStaticElementInteractions: the select above does the same for the keyboard */}
			<div
				onPointerMove={follow}
				onPointerLeave={(event) =>
					event.pointerType !== "touch" && setSpot(null)
				}
				onClick={press}
				onKeyDown={walk}
				onFocus={focus}
				onBlur={() => setSpot(null)}
			>
				<Table rows={rows} pinned={pinned} done={done} />
			</div>
			<JobCard spot={spot} rows={rows} pinned={pinned} />
		</div>
	);
}

const keyOf = (spot: Spot | null) => (spot ? `${spot.row}:${spot.col}` : "");

function spotAt(target: Element): Spot | null {
	const tr = target.closest<HTMLTableRowElement>("tbody tr");
	if (!tr) return null;
	const cell = target.closest<HTMLElement>("[data-job]");
	return {
		row: tr.sectionRowIndex,
		col: cell ? Number(cell.dataset.job) : null,
	};
}

/** Says in words what one dot means. */
function JobCard({
	spot,
	rows,
	pinned,
}: {
	spot: Spot | null;
	rows: Skill[];
	pinned: number | null;
}) {
	// Keep the last words while the card fades out.
	const last = useRef<{ row: number; col: number }>({ row: 0, col: 0 });
	if (spot && spot.col !== null && rows[spot.row])
		last.current = { row: spot.row, col: spot.col };
	const { row, col } = last.current;
	const job = columns[col];
	const skill = rows[row] ?? rows[0];
	const need = job.needs.get(skill.key);
	return (
		<div
			data-part="card"
			aria-hidden
			className="group/card pointer-events-none invisible absolute top-0 left-0 z-10 w-76 max-w-[calc(100vw-1rem)] rounded-xl bg-ink px-4 py-3 text-paper leading-snug data-[corner=bl]:rounded-bl-none data-[corner=br]:rounded-br-none data-[corner=tl]:rounded-tl-none data-[corner=tr]:rounded-tr-none"
		>
			<p className="font-bold text-lg">
				{job.company}, {job.place}
			</p>
			<p className="mt-1 text-lg">
				{need === "must" && "Must have: "}
				{need === "nice" && "Nice to have: "}
				{!need && "Does not name "}
				<span className="mark whitespace-nowrap font-bold">{skill.name}</span>
			</p>
			<p className="mt-1">
				This job names {job.needs.size} of {rankedSkills.length} skills.
			</p>
			<p className="mt-1 flex items-center gap-1.5 font-semibold">
				<Pin
					aria-hidden
					size={16}
					fill={pinned === col ? "currentColor" : "none"}
				/>
				<span>
					{pinned === col ? "Pinned. " : ""}
					<span className="pointer-coarse:hidden">Click</span>
					<span className="hidden pointer-coarse:inline">Tap</span>
					{pinned === col ? " again to let go." : " to pin it."}
				</span>
			</p>
		</div>
	);
}

const needWords = {
	must: "must have",
	nice: "nice to have",
	none: "not named",
};

const Table = memo(function Table({
	rows,
	pinned,
	done,
}: {
	rows: Skill[];
	pinned: number | null;
	done: Done;
}) {
	return (
		<table className="block w-full @3xl:table">
			<caption className="sr-only">
				Skills in {jobs.length} job posts, and in a wider count of 30 posts
			</caption>
			<thead className="hidden @3xl:table-header-group">
				<tr className="text-left text-ink-soft">
					<th scope="col" className="py-2 font-normal">
						Skill
					</th>
					<th scope="col" className="py-2 font-normal">
						<span className="flex flex-wrap items-center gap-x-5">
							<Key kind="must" />
							<Key kind="nice" />
							<Key kind="none" />
						</span>
					</th>
					<th scope="col" className="whitespace-nowrap py-2 pl-6 font-normal">
						These posts
					</th>
					<th
						scope="col"
						className="hidden whitespace-nowrap py-2 pl-6 font-normal @5xl:table-cell"
					>
						Wider count
					</th>
				</tr>
			</thead>
			<tbody className="block @3xl:table-row-group">
				{rows.map((skill) => (
					<tr
						key={skill.key}
						className="group/row grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 border-rule border-b py-3 @3xl:table-row @3xl:py-0"
					>
						<th
							scope="row"
							className="text-left font-normal @3xl:border-rule @3xl:border-b @3xl:pr-6"
						>
							<Link
								to="/concepts/$slug"
								params={{ slug: skill.concept }}
								className={cx(
									"block min-h-11 content-center text-ink @3xl:min-h-14 @3xl:min-w-60 @5xl:whitespace-nowrap",
									"motion-safe:transition-colors motion-safe:duration-150",
									"group-data-[need=no]/row:text-ink-soft",
								)}
							>
								<span className="-mx-1 rounded bg-[linear-gradient(var(--hi),var(--hi))] bg-[length:0%_100%] bg-no-repeat px-1 font-bold text-xl leading-snug group-data-[need=no]/row:font-normal group-data-hot/row:bg-[length:100%_100%] group-data-hot/row:font-bold! group-data-hot/row:text-on-hi motion-safe:transition-[background-size,color] motion-safe:duration-150">
									{skill.name}
								</span>
								{done[learnKey(skill.concept)] && (
									<>
										<Check
											aria-hidden
											size={20}
											strokeWidth={3}
											className="ml-2 inline-block text-tick"
										/>
										<span className="sr-only">, learned</span>
									</>
								)}
								{pinned !== null && (
									<span className="sr-only">
										,{" "}
										{needWords[columns[pinned].needs.get(skill.key) ?? "none"]}
									</span>
								)}
								<span className="block text-ink-soft leading-snug">
									{skill.also}
								</span>
							</Link>
						</th>
						<td className="order-3 col-span-2 mt-2 @3xl:mt-0 @3xl:w-full @3xl:border-rule @3xl:border-b">
							<span aria-hidden className="flex">
								{columns.map((job, index) => {
									const kind = job.needs.get(skill.key) ?? "none";
									return (
										<span
											key={job.href + job.company}
											data-job={index}
											data-kind={kind}
											className={cx(
												"group/dot grid h-7 min-w-0 flex-1 cursor-pointer place-items-center @3xl:h-14",
												"motion-safe:transition-opacity motion-safe:duration-150",
												"group-data-focus/chart:opacity-30 group-data-hot/row:opacity-75! data-on:opacity-100! data-hot:opacity-100!",
											)}
										>
											<Dot kind={kind} />
										</span>
									);
								})}
							</span>
						</td>
						<td className="text-right @3xl:border-rule @3xl:border-b @3xl:pl-6 @3xl:text-left">
							<span className="whitespace-nowrap font-bold text-xl tabular-nums">
								{skill.count} of {jobs.length}
							</span>
							{skill.wider !== undefined && (
								<span className="block whitespace-nowrap text-ink-soft leading-snug @5xl:hidden">
									wider: {skill.wider} of 30
								</span>
							)}
						</td>
						<td className="hidden whitespace-nowrap text-ink-soft tabular-nums @5xl:table-cell @5xl:border-rule @5xl:border-b @5xl:pl-6">
							{skill.wider === undefined
								? "not counted"
								: `${skill.wider} of 30`}
						</td>
					</tr>
				))}
			</tbody>
		</table>
	);
});

type DotKind = "must" | "nice" | "none";

function Dot({ kind }: { kind: DotKind }) {
	return (
		<span
			className={cx(
				"block rounded-full",
				kind === "none" && "size-1 bg-track group-data-hot/dot:bg-on-hi",
				kind !== "none" && "size-2.5 @3xl:size-3.5 @5xl:size-4",
				kind === "must" && "bg-pen outline-on-hi group-data-hot/dot:outline-2",
				kind === "nice" &&
					"border-2 border-pen group-data-hot/dot:border-on-hi @3xl:border-3",
			)}
		/>
	);
}

function Key({ kind }: { kind: DotKind }) {
	return (
		<span className="inline-flex items-center gap-2">
			<Dot kind={kind} />
			{needWords[kind]}
		</span>
	);
}
