import { ArrowRight } from "lucide-react";
import { useRef, useState } from "react";
import { Board, Card, Zone } from "#/components/play/Board";
import { shake } from "#/components/play/burst";
import { StreamText } from "#/components/play/StreamText";
import { Button } from "#/components/ui/Button";
import { gsap, motionDuration, useGSAP } from "#/lib/gsap";
import { Conclusion, Goal, LabFrame, Live, Verdict, win } from "./parts";

type Thing =
	| "documents"
	| "question"
	| "pieces"
	| "vectors"
	| "shelf"
	| "question numbers"
	| "found"
	| "prompt"
	| "answer";
type Part = {
	id: string;
	name: string;
	text: string;
	needs: Thing[];
	gives: Thing;
};

const parts: Part[] = [
	{
		id: "find",
		name: "Find",
		text: "the closest pieces",
		needs: ["shelf", "question numbers"],
		gives: "found",
	},
	{
		id: "embed",
		name: "Embed the pieces",
		text: "turn them into numbers",
		needs: ["pieces"],
		gives: "vectors",
	},
	{
		id: "answer",
		name: "Answer",
		text: "the model writes",
		needs: ["prompt"],
		gives: "answer",
	},
	{
		id: "train",
		name: "Train the model",
		text: "on your documents",
		needs: [],
		gives: "answer",
	},
	{
		id: "cut",
		name: "Cut",
		text: "documents into pieces",
		needs: ["documents"],
		gives: "pieces",
	},
	{
		id: "prompt",
		name: "Build the prompt",
		text: "question and pieces",
		needs: ["found"],
		gives: "prompt",
	},
	{
		id: "embedQuestion",
		name: "Embed the question",
		text: "turn it into numbers",
		needs: ["question"],
		gives: "question numbers",
	},
	{
		id: "save",
		name: "Save",
		text: "numbers in PostgreSQL",
		needs: ["vectors"],
		gives: "shelf",
	},
];
const byId = Object.fromEntries(parts.map((part) => [part.id, part]));
const beforeSlots = ["1", "2", "3"];
const askSlots = ["4", "5", "6", "7"];
const allSlots = [...beforeSlots, ...askSlots];

const missing: Partial<Record<Thing, string>> = {
	question: "There is no question yet. This row runs before anyone asks.",
	pieces: "There are no pieces yet. Cut the documents first.",
	vectors: "There are no numbers to save. Embed the pieces first.",
	shelf: "The database is empty. Fill it before anyone asks.",
	"question numbers":
		"The question is still text. Turn it into numbers first, then compare.",
	found: "There is nothing to put in the prompt. Find the best pieces first.",
	prompt:
		"The model has nothing to read, so it would guess. Build the prompt first.",
};

type Slots = Record<string, string | undefined>;
type Stop = { at: number; reason: string };

/** Walks through the slots like the ball does. Returns the first slot that cannot do its job. */
function inspect(slots: Slots): Stop | null {
	const have = new Set<Thing>(["documents"]);
	for (const [at, slot] of allSlots.entries()) {
		if (at === beforeSlots.length) have.add("question");
		const part = byId[slots[slot] ?? ""];
		if (!part) return { at, reason: "This slot is empty." };
		if (part.id === "train")
			return {
				at,
				reason:
					"RAG never trains the model. The model only reads your pieces when a question comes. That is why you can change a document today and get the new answer today.",
			};
		if (at >= beforeSlots.length && ["cut", "embed", "save"].includes(part.id))
			return {
				at,
				reason:
					"This would work, but you would do it again for every question. Do it once, before anyone asks.",
			};
		const gap = part.needs.find((thing) => !have.has(thing));
		if (gap) return { at, reason: missing[gap] ?? "Something is missing." };
		have.add(part.gives);
	}
	return null;
}

export default function RagMachineGame() {
	const [slots, setSlots] = useState<Slots>({});
	const [passed, setPassed] = useState(0);
	const [running, setRunning] = useState(false);
	const [result, setResult] = useState<Stop | "works" | null>(null);
	const machine = useRef<HTMLDivElement>(null);
	const ball = useRef<HTMLSpanElement>(null);
	const ride = useRef<gsap.core.Timeline | null>(null);
	const { contextSafe } = useGSAP({ scope: machine });
	const used = Object.values(slots);
	const tray = parts.filter((part) => !used.includes(part.id));

	function place(card: string, zone: string) {
		ride.current?.kill();
		gsap.set(ball.current, { autoAlpha: 0 });
		setRunning(false);
		setResult(null);
		setPassed(0);
		setSlots((current) => {
			const next = { ...current };
			const from = allSlots.find((slot) => current[slot] === card);
			if (from) next[from] = undefined;
			if (zone !== "tray") {
				// The card that was there goes to the old place of the new card.
				if (from) next[from] = current[zone];
				next[zone] = card;
			}
			return next;
		});
	}

	const start = contextSafe(() => {
		const stop = inspect(slots);
		const box = machine.current?.getBoundingClientRect();
		if (!box || !machine.current) return;
		const targets = allSlots
			.slice(0, stop ? stop.at + 1 : undefined)
			.map(
				(slot) =>
					machine.current?.querySelector(`[data-zone="${slot}"]`) ?? null,
			);
		setResult(null);
		setPassed(0);
		setRunning(true);
		const step = motionDuration(0.36);
		const timeline = gsap.timeline({
			onComplete: () => {
				setRunning(false);
				setPassed(stop ? stop.at : allSlots.length);
				setResult(stop ?? "works");
				const last = targets.at(-1) ?? null;
				if (stop) shake(last);
				else win("rag-machine", last);
			},
		});
		ride.current = timeline;
		targets.forEach((target, index) => {
			if (!target) return;
			const slot = target.getBoundingClientRect();
			const to = {
				x: slot.left - box.left + slot.width / 2 - 14,
				y: slot.top - box.top - 14,
			};
			if (index === 0) timeline.set(ball.current, { ...to, autoAlpha: 1 });
			else
				timeline.to(ball.current, {
					...to,
					duration: step,
					ease: "power2.inOut",
				});
			timeline.call(() => setPassed(index), undefined, "<50%");
			timeline.to(ball.current, {
				y: to.y - 12,
				duration: step / 3,
				yoyo: true,
				repeat: 1,
				ease: "power1.out",
			});
		});
		timeline.to(ball.current, { autoAlpha: 0, duration: motionDuration(0.3) });
	});

	function row(title: string, hint: string, ids: string[]) {
		return (
			<section aria-label={title}>
				<h2 className="font-bold text-2xl">{title}</h2>
				<p className="text-ink-soft">{hint}</p>
				<div className="mt-5 grid @2xl:grid-cols-4 grid-cols-2 gap-x-3 @2xl:gap-x-9 gap-y-8">
					{ids.map((slot) => {
						const part = byId[slots[slot] ?? ""];
						const index = allSlots.indexOf(slot);
						const stopped =
							result !== null && result !== "works" && result.at === index;
						return (
							<Zone
								key={slot}
								id={slot}
								label={`Slot ${slot}`}
								holds={part ? [part.id] : []}
								tone={stopped ? "bad" : index < passed ? "good" : "open"}
								className="grid min-h-32"
							>
								{slot !== ids[0] && (
									<ArrowRight
										aria-hidden
										className="absolute top-1/2 -left-8 hidden -translate-y-1/2 text-ink @2xl:block"
										size={24}
										strokeWidth={2.5}
									/>
								)}
								{part ? (
									<PartCard part={part} className="m-1" />
								) : (
									<span className="self-center text-center font-extrabold text-4xl text-track">
										{slot}
									</span>
								)}
							</Zone>
						);
					})}
				</div>
			</section>
		);
	}

	return (
		<LabFrame>
			<Goal>
				Build a machine that answers from your own documents. Put the parts in
				the right order, then send a question through. One part does not belong.
			</Goal>
			<Board
				onPlace={place}
				className="grid @4xl:grid-cols-[17rem_minmax(0,1fr)] items-start gap-10"
			>
				<section aria-label="Parts">
					<h2 className="mb-3 font-bold text-2xl">Parts</h2>
					<Zone
						id="tray"
						label="Parts box"
						holds={tray.map((part) => part.id)}
						className="min-h-24 p-3"
					>
						<div className="flex @4xl:flex-col flex-wrap gap-3">
							{tray.map((part) => (
								<PartCard key={part.id} part={part} />
							))}
						</div>
					</Zone>
				</section>
				<div className="flex min-w-0 flex-col gap-8">
					<div ref={machine} className="relative flex flex-col gap-10">
						{row(
							"Before anyone asks",
							"Runs once, and again when a document changes.",
							beforeSlots,
						)}
						{row("When a question comes", "Runs for every question.", askSlots)}
						<span
							ref={ball}
							aria-hidden
							className="pointer-events-none invisible absolute top-0 left-0 z-30 size-7 rounded-full border-4 border-on-hi bg-hi"
						/>
					</div>
					<div className="flex flex-wrap items-center gap-4">
						<Button
							disabled={running || used.every((id) => !id)}
							onClick={start}
						>
							{running ? "Running" : "Start the machine"}
						</Button>
					</div>
					<Live>
						{result === "works" && (
							<Verdict good title="It works. You built RAG.">
								<StreamText
									text="Sale shoes can be returned within 7 days. You get store credit. Source: shop policy, piece 3."
									className="max-w-[40ch] font-hand text-2xl text-pen leading-snug"
								/>
								<p>
									The model did not learn anything new. It read the right piece
									at the right time.
								</p>
							</Verdict>
						)}
						{result && result !== "works" && (
							<Verdict
								good={false}
								title={`The ball stopped at slot ${result.at + 1}.`}
							>
								<p>{result.reason}</p>
							</Verdict>
						)}
					</Live>
				</div>
			</Board>
			<Conclusion>
				<p>
					RAG is two small programs. One prepares your documents. The other one
					finds the best pieces for each question and gives them to the model.
				</p>
				<p>
					When an answer is wrong, look at the pieces first. If the right piece
					was not found, a better model will not help.
				</p>
			</Conclusion>
		</LabFrame>
	);
}

function PartCard({ part, className }: { part: Part; className?: string }) {
	return (
		<Card id={part.id} name={part.name} className={className}>
			<span className="block font-semibold">{part.name}</span>
			<span className="block">{part.text}</span>
		</Card>
	);
}
