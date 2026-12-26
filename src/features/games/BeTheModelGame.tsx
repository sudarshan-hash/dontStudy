import { useEffect, useRef, useState } from "react";
import { Board, Card, Zone } from "#/components/play/Board";
import { Button } from "#/components/ui/Button";
import { cx } from "#/lib/cx";
import {
	Conclusion,
	choiceClass,
	Goal,
	LabFrame,
	Live,
	Verdict,
	win,
} from "./parts";

type Move = "search_docs" | "get_order" | "send_email" | "final_answer";

const moves: { id: Move; text: string }[] = [
	{ id: "search_docs", text: "Read the shop's help pages" },
	{ id: "get_order", text: "Look up one order" },
	{ id: "send_email", text: "Send a real email" },
	{ id: "final_answer", text: "Reply and stop" },
];

type Step = {
	right: Move;
	/** What the model writes: a tool request, or the reply. */
	writes: string;
	/** What your code sends back after running the tool. */
	returns?: string;
	/** What happens after a wrong move. */
	wrong: Partial<Record<Move, string>>;
};
type Scene = { id: string; user: string; steps: Step[]; lesson: string };

const noNeed =
	"Nothing here asks for that. An extra call costs time and money.";
const emailRisk =
	"Nobody asked for an email, and you cannot take an email back. Be careful with tools that change something.";

const scenes: Scene[] = [
	{
		id: "hours",
		user: "Is the shop open on Sunday?",
		steps: [
			{
				right: "search_docs",
				writes: 'search_docs({ "query": "opening hours Sunday" })',
				returns: "Shop hours: Monday to Saturday, 10 to 8. Closed on Sunday.",
				wrong: {
					final_answer:
						'You said: "Yes, we are open from 10 to 6." That was a guess, and it is wrong. A model does not know the hours of this shop. Look it up first.',
					get_order: noNeed,
					send_email: emailRisk,
				},
			},
			{
				right: "final_answer",
				writes: "No, we are closed on Sunday. We open again on Monday at 10.",
				wrong: {
					search_docs:
						"You already have the answer. Asking again and again is how agents get stuck.",
					get_order: noNeed,
					send_email: emailRisk,
				},
			},
		],
		lesson:
			"One question, two model calls: one to ask for the tool, one to write the reply.",
	},
	{
		id: "late",
		user: "Where is my order 1042? If it is late, send me an apology by email.",
		steps: [
			{
				right: "get_order",
				writes: 'get_order({ "order_id": 1042 })',
				returns: "shipped, 3 days late",
				wrong: {
					final_answer:
						"You do not know where the order is yet, so any answer is a guess.",
					search_docs:
						"Help pages do not know where one parcel is. Live data comes from the database.",
					send_email: "Too early. You do not know yet if the order is late.",
				},
			},
			{
				right: "send_email",
				writes: 'send_email({ "subject": "Sorry, your order 1042 is late" })',
				returns: "sent",
				wrong: {
					final_answer:
						"The user asked for two things. The order is late, so the email is still missing.",
					get_order: "You already have this result. It is in the chat above.",
					search_docs: noNeed,
				},
			},
			{
				right: "final_answer",
				writes:
					"Your order was shipped, but it is 3 days late. I sent you an apology by email.",
				wrong: {
					send_email:
						"You already sent it. Now the customer has two emails. Your code should block a repeated action.",
					get_order: "You already have this result. It is in the chat above.",
					search_docs: noNeed,
				},
			},
		],
		lesson:
			"Each result decided the next move. That is why it is a loop and not a fixed list of steps.",
	},
	{
		id: "bye",
		user: "Thanks, that is all. Bye!",
		steps: [
			{
				right: "final_answer",
				writes: "Happy to help. Bye!",
				wrong: {
					search_docs: noNeed,
					get_order: noNeed,
					send_email: emailRisk,
				},
			},
		],
		lesson: "Sometimes the best tool is no tool.",
	},
];

type Entry = {
	move: Move;
	ok: boolean;
	writes?: string;
	returns?: string;
	note?: string;
};

export default function BeTheModelGame() {
	const [sceneIndex, setSceneIndex] = useState(0);
	const [step, setStep] = useState(0);
	const [log, setLog] = useState<(Entry & { id: number })[]>([]);
	const [solved, setSolved] = useState<string[]>([]);
	const drop = useRef<HTMLDivElement>(null);
	const scene = scenes[sceneIndex];
	const over = step >= scene.steps.length;
	const mistakes = log.filter((entry) => !entry.ok).length;
	const next = scenes.find((item) => !solved.includes(item.id));

	// On a phone the cards are below the chat, so bring the new line back into view.
	const lines = log.length;
	useEffect(() => {
		if (lines > 0) drop.current?.scrollIntoView({ block: "nearest" });
	}, [lines]);

	function open(index: number) {
		setSceneIndex(index);
		setStep(0);
		setLog([]);
	}

	function place(card: string, zone: string) {
		if (zone !== "move" || over) return;
		const move = card as Move;
		const now = scene.steps[step];
		const ok = now.right === move;
		setLog((entries) => [
			...entries,
			ok
				? {
						id: entries.length,
						move,
						ok,
						writes: now.writes,
						returns: now.returns,
					}
				: { id: entries.length, move, ok, note: now.wrong[move] },
		]);
		if (!ok) return;
		setStep(step + 1);
		if (step + 1 < scene.steps.length) return;
		const done = [...new Set([...solved, scene.id])];
		setSolved(done);
		if (done.length === scenes.length) win("be-the-model", drop.current);
	}

	return (
		<LabFrame>
			<Goal>
				Now you are the model. Read the chat and choose the next move. You
				cannot run a tool yourself. You can only ask for it, and the app runs
				it.
			</Goal>
			<fieldset>
				<legend className="mb-2 font-semibold">
					Three customers are waiting
				</legend>
				<div className="grid @2xl:grid-cols-3 gap-2">
					{scenes.map((item, index) => (
						<button
							key={item.id}
							type="button"
							aria-pressed={index === sceneIndex}
							onClick={() => open(index)}
							className={choiceClass(index === sceneIndex)}
						>
							{item.user}
							{solved.includes(item.id) && (
								<span className="block font-semibold text-sm">Solved</span>
							)}
						</button>
					))}
				</div>
			</fieldset>
			<Board
				onPlace={place}
				className="grid @3xl:grid-cols-[minmax(0,1fr)_19rem] items-start gap-8"
			>
				<div className="rounded-xl border border-rule bg-sheet @md:p-6 p-4">
					<ol className="flex flex-col gap-4" aria-live="polite">
						<Line who="Customer">{scene.user}</Line>
						{log.map((entry) => (
							<Line key={entry.id} who="You" bad={!entry.ok}>
								{entry.ok ? (
									<>
										<span
											className={
												entry.returns
													? "break-words font-mono text-base"
													: undefined
											}
										>
											{entry.writes}
										</span>
										{entry.returns && (
											<span className="mt-3 block border-rule border-t pt-3">
												<span className="font-semibold">The app ran it: </span>
												{entry.returns}
											</span>
										)}
									</>
								) : (
									<>
										<span className="font-mono text-base">{entry.move}</span>
										<span className="mt-1 block">{entry.note}</span>
									</>
								)}
							</Line>
						))}
					</ol>
					<div ref={drop} className="mt-5">
						{over ? (
							<Verdict
								good
								title={
									mistakes === 0
										? `Solved in ${log.length} model ${log.length === 1 ? "call" : "calls"}, with no wrong move.`
										: `Solved in ${log.length} model calls. The shortest way is ${scene.steps.length}.`
								}
							>
								<p>{scene.lesson}</p>
								{next && (
									<Button
										className="mt-2"
										onClick={() => open(scenes.indexOf(next))}
									>
										Next customer
									</Button>
								)}
							</Verdict>
						) : (
							<Zone
								id="move"
								label="Your move"
								className="grid min-h-28 place-items-center p-4"
							>
								<span className="font-bold text-ink-soft text-xl">
									Your next move
								</span>
							</Zone>
						)}
					</div>
				</div>
				<section aria-label="Your moves">
					<h2 className="mb-3 font-bold text-2xl">You can ask for</h2>
					<div
						className={cx(
							"grid @md:grid-cols-2 @3xl:grid-cols-1 gap-3",
							over && "opacity-50",
						)}
						inert={over}
					>
						{moves.map((move) => (
							<Card key={move.id} id={move.id} name={move.id}>
								<span className="block font-mono font-semibold text-base">
									{move.id}
								</span>
								<span className="block">{move.text}</span>
							</Card>
						))}
					</div>
				</section>
			</Board>
			<Live>
				{solved.length === scenes.length && (
					<Verdict good title="All three customers are happy.">
						<p>You just did by hand what an agent loop does in code.</p>
					</Verdict>
				)}
			</Live>
			<Conclusion>
				<p>
					A model with tools only writes requests. Your code decides if a
					request is allowed, runs it and sends the result back. Then the model
					looks again.
				</p>
				<p>
					Your code also needs a limit, for example 6 calls, so a confused model
					cannot run forever.
				</p>
			</Conclusion>
		</LabFrame>
	);
}

function Line({
	who,
	bad,
	children,
}: {
	who: "Customer" | "You";
	bad?: boolean;
	children: React.ReactNode;
}) {
	return (
		<li
			className={cx(
				"max-w-[52ch] rounded-lg border-2 px-4 py-3 text-lg leading-snug",
				who === "Customer" ? "self-start border-ink" : "self-end",
				who === "You" && (bad ? "border-red" : "border-pen"),
			)}
		>
			<span
				className={cx(
					"block font-semibold text-sm",
					who === "You" && (bad ? "text-red" : "text-pen"),
				)}
			>
				{who === "You"
					? bad
						? "You, the model: wrong move"
						: "You, the model"
					: who}
			</span>
			{children}
		</li>
	);
}
