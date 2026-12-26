import { useRef, useState } from "react";
import { Board, Card, Zone } from "#/components/play/Board";
import { shake } from "#/components/play/burst";
import { StreamText } from "#/components/play/StreamText";
import { Button } from "#/components/ui/Button";
import { cx } from "#/lib/cx";
import { Conclusion, Goal, LabFrame, Live, Verdict, win } from "./parts";

const LIMIT = 300;
const ANSWER = 80;
const ROOM = LIMIT - ANSWER;
/** Pixels for one token, so a big text is really a big card. */
const SCALE = 1.5;

const items = [
	{
		id: "chat",
		name: "Last month's chat",
		text: "About a parcel that got lost.",
		tokens: 90,
	},
	{
		id: "policy",
		name: "Sale policy",
		text: "Return within 7 days. Store credit, not money.",
		tokens: 70,
	},
	{
		id: "full",
		name: "The full shop policy",
		text: "Every rule for every product.",
		tokens: 240,
	},
	{
		id: "question",
		name: "Ravi's question",
		text: "Can I return my shoes?",
		tokens: 30,
	},
	{
		id: "delivery",
		name: "Delivery page",
		text: "Parcels arrive in 3 to 5 days.",
		tokens: 80,
	},
	{
		id: "order",
		name: "Ravi's order",
		text: "Shoes from the sale. They arrived 3 days ago.",
		tokens: 50,
	},
	{
		id: "rules",
		name: "Your rules",
		text: "Be short. Never offer extra money.",
		tokens: 60,
	},
];
const byId = Object.fromEntries(items.map((item) => [item.id, item]));

type Result = { good: boolean; answer?: string; title: string; why: string };

function ask(packed: string[], used: number): Result {
	const has = (id: string) => packed.includes(id);
	if (used > ROOM)
		return {
			good: false,
			title: `The bag is too full by ${used - ROOM} tokens.`,
			why: "Some APIs return an error now. Some tools quietly cut the oldest text, and that can be your rules. Take something out.",
		};
	if (!has("question"))
		return {
			good: false,
			answer: "Hello! How can I help you today?",
			title: "The model never saw the question.",
			why: "A model API remembers nothing. You must send the question every time.",
		};
	if (!has("policy"))
		return {
			good: false,
			answer:
				"Sure! You have 30 days to return them, and you get your money back.",
			title: "It sounds sure, but it guessed.",
			why: "The model does not know the rules of your shop. If you do not send them, it fills the gap with something that sounds normal.",
		};
	if (!has("order"))
		return {
			good: false,
			answer:
				"Sale items can be returned within 7 days. Did you buy them in the sale, and when did they arrive?",
			title: "Not wrong, but Ravi has to do the work.",
			why: "His order is in your database. Send it, and the model can answer at once.",
		};
	if (!has("rules"))
		return {
			good: false,
			answer:
				"Yes, you have 4 days left! I am also giving you 500 rupees for the trouble.",
			title: "Good facts, but an expensive promise.",
			why: "Nobody told the model what it must not do. Your rules go in every request too.",
		};
	return {
		good: true,
		answer:
			"Yes, Ravi. You have 4 days left to return them. You will get store credit, not money.",
		title: "This is context engineering.",
		why: "You sent only what this question needs, and you left space for the answer. The full policy was correct too, but it was too big.",
	};
}

export default function PackContextGame() {
	const [packed, setPacked] = useState<string[]>([]);
	const [result, setResult] = useState<Result | null>(null);
	const bag = useRef<HTMLDivElement>(null);
	const used = packed.reduce((sum, id) => sum + byId[id].tokens, 0);
	const tooFull = used > ROOM;

	function place(card: string, zone: string) {
		setResult(null);
		setPacked((current) => {
			const rest = current.filter((id) => id !== card);
			return zone === "bag" ? [...rest, card] : rest;
		});
	}

	return (
		<LabFrame>
			<Goal>
				Ravi asks: <strong>"Can I return my shoes?"</strong> The model sees only
				what you put in the bag. Pack it, then ask the model.
			</Goal>
			<Board
				onPlace={place}
				className="grid @3xl:grid-cols-[20rem_minmax(0,1fr)] items-start gap-8"
			>
				<div ref={bag}>
					<div className="mb-3 flex items-baseline justify-between gap-4">
						<h2 className="font-bold text-2xl">The bag</h2>
						<p className={cx("tabular-nums", tooFull && "font-bold text-red")}>
							{used} of {ROOM} tokens
						</p>
					</div>
					<div
						aria-hidden
						className="mx-auto h-9 w-32 rounded-t-full border-4 border-ink border-b-0"
					/>
					<Zone
						id="bag"
						label="Bag"
						holds={packed}
						tone="solid"
						className="rounded-t-sm rounded-b-3xl"
					>
						<div
							className="relative flex flex-col-reverse px-2 transition-[height] duration-300 motion-reduce:transition-none"
							style={{ height: Math.max(LIMIT, used + ANSWER) * SCALE }}
						>
							<p
								className="grid shrink-0 place-items-center border-track border-t-2 border-dashed px-4 text-center text-ink-soft"
								style={{ height: ANSWER * SCALE }}
							>
								Keep this free: {ANSWER} tokens for the answer
							</p>
							{packed.map((id) => (
								<Card
									key={id}
									id={id}
									name={byId[id].name}
									style={{ height: byId[id].tokens * SCALE }}
									className="flex shrink-0 items-center justify-between gap-3 py-0"
								>
									<span className="font-semibold">{byId[id].name}</span>
									<span className="font-mono text-sm">{byId[id].tokens}</span>
								</Card>
							))}
							{tooFull && (
								<p
									className="pointer-events-none absolute -inset-x-3 z-10 border-red border-t-4"
									style={{ bottom: LIMIT * SCALE }}
								>
									<span className="absolute right-0 rounded-b-md bg-red px-2 font-semibold text-paper text-sm">
										The bag ends here
									</span>
								</p>
							)}
						</div>
					</Zone>
				</div>
				<div className="flex flex-col gap-6">
					<div>
						<h2 className="mb-3 font-bold text-2xl">On the table</h2>
						<Zone
							id="table"
							label="Table"
							holds={items
								.map((item) => item.id)
								.filter((id) => !packed.includes(id))}
							className="min-h-24 p-3"
						>
							<div className="grid @xl:grid-cols-2 gap-3">
								{items
									.filter((item) => !packed.includes(item.id))
									.map((item) => (
										<Card key={item.id} id={item.id} name={item.name}>
											<span className="flex justify-between gap-3">
												<span className="font-semibold">{item.name}</span>
												<span className="font-mono text-sm">{item.tokens}</span>
											</span>
											<span className="block">{item.text}</span>
										</Card>
									))}
							</div>
						</Zone>
					</div>
					<Button
						className="self-start"
						disabled={packed.length === 0}
						onClick={() => {
							const next = ask(packed, used);
							setResult(next);
							if (next.good) win("pack-context", bag.current);
							else if (tooFull) shake(bag.current);
						}}
					>
						Ask the model
					</Button>
					<Live>
						{result && (
							<div className="space-y-5">
								{result.answer && (
									<StreamText
										text={result.answer}
										className="max-w-[36ch] font-hand text-2xl text-pen leading-snug"
									/>
								)}
								<Verdict good={result.good} title={result.title}>
									<p>{result.why}</p>
								</Verdict>
							</div>
						)}
					</Live>
				</div>
			</Board>
			<Conclusion>
				<p>
					The context window is a bag with a fixed size. The question, your
					rules, the documents and the answer all share it.
				</p>
				<p className="text-ink-soft text-sm">
					We wrote the answers for this game, and the bag is tiny. Real models
					have room for thousands of tokens, but the same choices.
				</p>
			</Conclusion>
		</LabFrame>
	);
}
