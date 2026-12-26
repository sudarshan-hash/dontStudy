import { Link } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Board, Card, Zone } from "#/components/play/Board";
import { Button, buttonClass } from "#/components/ui/Button";
import { concepts } from "#/content/concepts";
import { learnedOn, weeks } from "#/content/plan";
import type { Week } from "#/content/types";
import { createFlagStore } from "#/lib/flagStore";
import { choiceClass, Goal, LabFrame, win } from "./parts";

const store = createFlagStore("dontstudy.interview.v1");
const STAR_AT = 10;

const cards = concepts.flatMap((concept) =>
	concept.interview.map((item, index) => ({
		id: `${concept.slug}-${index}`,
		slug: concept.slug,
		title: concept.title,
		week: learnedOn(concept.slug).week,
		...item,
	})),
);
const byId = Object.fromEntries(cards.map((card) => [card.id, card]));

const rounds: { week: Week | 0; name: string }[] = [
	{ week: 0, name: "Everything" },
	...weeks.map((week) => ({ week: week.week, name: week.title })),
];
const idsOf = (week: Week | 0) =>
	cards
		.filter((card) => week === 0 || card.week === week)
		.map((card) => card.id);

function shuffle(ids: string[]) {
	const next = [...ids];
	for (let i = next.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[next[i], next[j]] = [next[j], next[i]];
	}
	return next;
}

export default function InterviewGame() {
	const [round, setRound] = useState<Week | 0>(0);
	const [queue, setQueue] = useState(() => idsOf(0));
	const [open, setOpen] = useState(false);
	const known = store.useFlags();
	const good = useRef<HTMLDivElement>(null);
	const inRound = idsOf(round);
	const knownHere = inRound.filter((id) => known[id]).length;
	const card = byId[queue[0]];

	function deal(week: Week | 0) {
		setRound(week);
		setOpen(false);
		setQueue(shuffle(idsOf(week)));
	}

	function place(id: string, zone: string) {
		if (zone === "deck") return;
		setOpen(false);
		if (zone === "good") {
			store.set(id, true);
			setQueue((ids) => ids.filter((item) => item !== id));
			const total = cards.filter(
				(item) => known[item.id] || item.id === id,
			).length;
			if (total === STAR_AT || queue.length === 1)
				win("interview-deck", good.current);
		} else {
			store.set(id, false);
			setQueue((ids) => [...ids.filter((item) => item !== id), id]);
		}
	}

	return (
		<LabFrame>
			<Goal>
				Read the question and <strong>say your answer out loud</strong>. Then
				look at the answer and throw the card to one side.
			</Goal>
			<fieldset>
				<legend className="mb-2 font-semibold">Choose a round</legend>
				<div className="flex flex-wrap gap-2">
					{rounds.map((item) => (
						<button
							key={item.week}
							type="button"
							aria-pressed={round === item.week}
							onClick={() => deal(item.week)}
							className={choiceClass(round === item.week)}
						>
							{item.name}
						</button>
					))}
				</div>
			</fieldset>
			<Board
				onPlace={place}
				className="grid @4xl:grid-cols-[11rem_minmax(0,1fr)_11rem] grid-cols-2 items-stretch gap-4"
			>
				<div className="@4xl:order-2 col-span-2 @4xl:col-span-1 min-h-80 rounded-xl border border-rule bg-sheet @md:p-8 p-4">
					{card ? (
						<>
							<p className="mb-3 text-ink-soft">
								{queue.length} {queue.length === 1 ? "card" : "cards"} left in
								this round
							</p>
							<Card
								key={card.id}
								id={card.id}
								name={card.q}
								className="w-full px-6 py-6 font-bold text-2xl @md:text-3xl"
							>
								{card.q}
							</Card>
							{open ? (
								<div className="mt-6">
									<p className="max-w-[60ch] text-lg">{card.a}</p>
									<Link
										to="/concepts/$slug"
										params={{ slug: card.slug }}
										className={buttonClass("quiet", "mt-2")}
									>
										Lesson: {card.title}
									</Link>
								</div>
							) : (
								<Button
									tone="outline"
									className="mt-6"
									onClick={() => setOpen(true)}
								>
									I said it. Show the answer
								</Button>
							)}
						</>
					) : (
						<div className="grid h-full place-content-center text-center">
							<p className="font-bold text-3xl">No cards left in this round.</p>
							<Button
								className="mt-5 justify-self-center"
								onClick={() => deal(round)}
							>
								Shuffle and go again
							</Button>
						</div>
					)}
				</div>
				<Zone
					id="again"
					label="Again"
					tone="solid"
					className="@4xl:order-1 grid min-h-28 place-content-center p-3 text-center"
				>
					<span className="font-bold text-red text-xl">Again</span>
					<span className="text-sm">It comes back later</span>
				</Zone>
				<div ref={good} className="@4xl:order-3 grid">
					<Zone
						id="good"
						label="I can say it"
						tone="solid"
						className="grid min-h-28 place-content-center p-3 text-center"
					>
						<span className="font-bold text-tick text-xl">I can say it</span>
						<span className="text-sm tabular-nums">
							{knownHere} of {inRound.length}
						</span>
					</Zone>
				</div>
			</Board>
			<p className="max-w-[62ch] text-ink-soft">
				These answers are examples. Use your own words and your own project. A
				small true story is better than a perfect sentence.
			</p>
		</LabFrame>
	);
}
