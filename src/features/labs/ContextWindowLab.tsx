import { useMemo, useRef, useState } from "react";
import { Button } from "#/components/ui/Button";
import { cx } from "#/lib/cx";
import { gsap, motionDuration, useGSAP } from "#/lib/gsap";
import {
	type ContextItem,
	type FittedWindow,
	fitWindow,
	type ItemKind,
	sumTokens,
} from "./logic/contextWindow";
import { Conclusion, LabFrame, Switch } from "./parts";

const WINDOW = 400;
const ANSWER_SPACE = 100;
const ROOM = WINDOW - ANSWER_SPACE;
const NAME = "Ravi";

// Token counts are real: OpenAI's o200k tokenizer, without the few extra tokens an API adds per message.
const systemPrompt: ContextItem = {
	id: "system",
	kind: "system",
	tokens: 47,
	text: "You are the help assistant of a small online shoe shop. Answer in short, simple sentences. Use only the shop documents you get. If the answer is not in them, say that you do not know. Never promise a refund.",
};

const chat: ContextItem[] = [
	{
		id: "m1",
		kind: "user",
		tokens: 17,
		text: "Hi! My name is Ravi. I bought running shoes from your shop last week.",
	},
	{
		id: "m2",
		kind: "model",
		tokens: 12,
		text: "Welcome! How can I help you with your shoes today?",
	},
	{
		id: "m3",
		kind: "user",
		tokens: 16,
		text: "They are too small for me. Can I change them for a bigger size?",
	},
	{
		id: "m4",
		kind: "model",
		tokens: 16,
		text: "Yes. Open your order page and choose Exchange. Then pick the new size.",
	},
	{
		id: "m5",
		kind: "user",
		tokens: 14,
		text: "How long does an exchange take? I have a race on Sunday.",
	},
	{
		id: "m6",
		kind: "model",
		tokens: 19,
		text: "It takes about 4 days after we collect the old pair, so Sunday is not sure.",
	},
	{
		id: "m7",
		kind: "user",
		tokens: 14,
		text: "Can I also change the colour? I want blue shoes this time.",
	},
	{
		id: "m8",
		kind: "model",
		tokens: 18,
		text: "Yes, if blue is in stock in your size. The order page shows the stock.",
	},
	{
		id: "m9",
		kind: "user",
		tokens: 13,
		text: "The shoe box is a little damaged. Is that a problem?",
	},
	{
		id: "m10",
		kind: "model",
		tokens: 17,
		text: "No. A damaged box is fine, but the shoes must be clean and unused.",
	},
];

const documents: ContextItem[] = [
	{
		id: "d1",
		kind: "document",
		tokens: 67,
		text: "Returns page: You can return shoes within 30 days of delivery. The shoes must be clean and unused. Sale items can be returned within 7 days. Socks and gift cards cannot be returned. The first pickup is free. After that, each pickup costs 80 rupees. Open your order page and choose Return to start.",
	},
	{
		id: "d2",
		kind: "document",
		tokens: 61,
		text: "Delivery page: Normal delivery takes 3 to 5 days. Fast delivery takes 1 day in big cities and costs 120 rupees more. We email a tracking link when the order leaves our warehouse. If the order is more than 2 days late, write to support with your order number.",
	},
	{
		id: "d3",
		kind: "document",
		tokens: 57,
		text: "Size guide: Our running shoes are small, so pick one size bigger than normal. Measure your foot in the evening, because feet grow a little during the day. Add 1 cm to the length of your foot. Then find that number in the size table on the product page.",
	},
	{
		id: "d4",
		kind: "document",
		tokens: 56,
		text: "Payment page: You can pay by card, by UPI or in cash on delivery. We never store your card number. If a payment fails, the bank sends the money back in 5 working days. Cash on delivery is possible for orders under 5000 rupees.",
	},
];

const startHistory = [systemPrompt, ...chat.slice(0, 4)];

const kindNames: Record<ItemKind, string> = {
	system: "System prompt",
	user: "Customer",
	model: "Model",
	document: "Document",
};

function countOf(items: ContextItem[], ...kinds: ItemKind[]) {
	return sumTokens(items.filter((item) => kinds.includes(item.kind)));
}

function describeLost(items: ContextItem[]) {
	const count = (kinds: ItemKind[], name: string) => {
		const amount = items.filter((item) => kinds.includes(item.kind)).length;
		if (amount === 0) return [];
		return [`${amount} ${name}${amount === 1 ? "" : "s"}`];
	};
	const names = [
		...(items.some((item) => item.kind === "system")
			? ["the system prompt"]
			: []),
		...count(["user", "model"], "message"),
		...count(["document"], "document"),
	];
	return `The window was full, so ${names.join(" and ")} fell out.`;
}

/** One sentence about what changed between two states of the window. */
function describeChange(before: FittedWindow, after: FittedWindow) {
	const lostNow = after.dropped.filter(
		(item) => !before.dropped.includes(item),
	);
	if (lostNow.length > 0) return describeLost(lostNow);
	if (after.dropped.length === 0) return "Everything fits.";
	const isBack = before.dropped.some((item) => after.inside.includes(item));
	return isBack ? "Some lost text fits again." : "Nothing more fell out.";
}

function WindowBar({
	parts,
}: {
	parts: { name: string; tokens: number; colour: string }[];
}) {
	let start = 0;
	const segments = parts.map((part) => {
		const segment = { ...part, start };
		start += part.tokens;
		return segment;
	});
	return (
		<div>
			<div
				aria-hidden="true"
				className="relative h-8 overflow-hidden rounded-lg border-2 border-ink bg-sheet"
			>
				{segments.map(({ name, tokens, colour, start: from }) => (
					<div
						key={name}
						className={cx(
							"absolute inset-0 origin-left transition-transform duration-500 ease-pen motion-reduce:transition-none",
							colour,
						)}
						style={{
							transform: `translateX(${(from / WINDOW) * 100}%) scaleX(${tokens / WINDOW})`,
						}}
					/>
				))}
			</div>
			<ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
				{segments.map(({ name, tokens, colour }) => (
					<li key={name} className="flex items-center gap-2">
						<span
							aria-hidden="true"
							className={cx("size-3 rounded-full border border-track", colour)}
						/>
						{name} <span className="font-mono tabular-nums">{tokens}</span>
					</li>
				))}
			</ul>
		</div>
	);
}

function ItemList({ items, lost }: { items: ContextItem[]; lost?: boolean }) {
	return (
		<ol className="divide-y divide-rule">
			{items.map((item) => (
				<li
					key={item.id}
					data-item={`${lost ? "lost" : "inside"}-${item.id}`}
					className="py-2.5"
				>
					<div className="flex items-baseline justify-between gap-3">
						<span className={cx("font-semibold", lost && "text-red")}>
							{kindNames[item.kind]}
						</span>
						<span className="shrink-0 font-mono text-ink-soft text-sm">
							{item.tokens} tokens
						</span>
					</div>
					<p
						className={cx(
							"leading-snug",
							item.kind === "document" && "line-clamp-2",
							lost && "text-red line-through",
						)}
					>
						{item.text}
					</p>
				</li>
			))}
		</ol>
	);
}

export default function ContextWindowLab() {
	const [history, setHistory] = useState(startHistory);
	const [keepSystem, setKeepSystem] = useState(true);
	const [asked, setAsked] = useState(false);
	const [news, setNews] = useState(
		"Add messages and documents until the window is full.",
	);
	const scope = useRef<HTMLDivElement>(null);
	const shown = useRef<Set<string> | null>(null);

	const fitted = useMemo(
		() => fitWindow(history, ROOM, keepSystem),
		[history, keepSystem],
	);
	const { inside, dropped, used } = fitted;
	const nextMessage = chat.find((item) => !history.includes(item));
	const nextDocument = documents.find((item) => !history.includes(item));
	const knowsName = inside.some((item) => item.text.includes(NAME));
	const systemLost = dropped.includes(systemPrompt);

	// Animate only the rows that are new since the last change.
	useGSAP(
		() => {
			const rows = gsap.utils.toArray<HTMLElement>(
				"[data-item]",
				scope.current,
			);
			const before = shown.current;
			shown.current = new Set(rows.map((row) => row.dataset.item ?? ""));
			if (!before || motionDuration(1) === 0) return;
			const fresh = rows.filter((row) => !before.has(row.dataset.item ?? ""));
			const isLost = (row: HTMLElement) =>
				row.dataset.item?.startsWith("lost") ?? false;
			if (fresh.length === 0) return;
			gsap.from(fresh, {
				y: (_, row) => (isLost(row) ? -32 : 20),
				rotation: (_, row) => (isLost(row) ? 2 : 0),
				opacity: 0,
				duration: 0.5,
				clearProps: "transform,opacity",
			});
		},
		{ scope, dependencies: [inside, dropped] },
	);

	/** Every change to the history or the switch goes through here, so the news line always matches. */
	function update(
		nextHistory: ContextItem[],
		nextKeep: boolean,
		intro: string,
	) {
		setHistory(nextHistory);
		setKeepSystem(nextKeep);
		setAsked(false);
		setNews(
			`${intro} ${describeChange(fitted, fitWindow(nextHistory, ROOM, nextKeep))}`,
		);
	}

	function add(item: ContextItem | undefined) {
		if (!item) return;
		update(
			[...history, item],
			keepSystem,
			`Added a ${item.kind === "document" ? "document" : "message"} with ${item.tokens} tokens.`,
		);
	}

	return (
		<LabFrame>
			<div className="flex flex-col gap-4">
				<div className="flex flex-wrap items-center gap-3">
					<Button onClick={() => add(nextMessage)} disabled={!nextMessage}>
						Add a message
					</Button>
					<Button onClick={() => add(nextDocument)} disabled={!nextDocument}>
						Add a document
					</Button>
					<Button
						tone="quiet"
						onClick={() => update(startHistory, keepSystem, "Started again.")}
					>
						Start again
					</Button>
				</div>
				<Switch
					label="Keep the system prompt safe"
					hint="On: your code never drops the rules you wrote for the model."
					checked={keepSystem}
					onChange={(next) =>
						update(
							history,
							next,
							next
								? "The system prompt is safe."
								: "The system prompt is not safe now.",
						)
					}
				/>
				<p aria-live="polite" className="font-semibold">
					{news}
				</p>
			</div>

			<section aria-label="Window size">
				<p className="mb-3">
					The window has {WINDOW} tokens. {ANSWER_SPACE} are kept empty for the
					answer. The text uses <strong className="tabular-nums">{used}</strong>{" "}
					of the other {ROOM}.
				</p>
				<WindowBar
					parts={[
						{
							name: "System prompt",
							tokens: countOf(inside, "system"),
							colour: "bg-ink",
						},
						{
							name: "Chat",
							tokens: countOf(inside, "user", "model"),
							colour: "bg-pen",
						},
						{
							name: "Documents",
							tokens: countOf(inside, "document"),
							colour: "bg-tick",
						},
						{ name: "Free", tokens: ROOM - used, colour: "bg-sheet" },
						{ name: "Answer space", tokens: ANSWER_SPACE, colour: "bg-track" },
					]}
				/>
			</section>

			<div ref={scope} className="grid @3xl:grid-cols-2 items-start gap-6">
				<section className="rounded-xl border border-rule bg-sheet @md:p-6 p-4">
					<h2 className="font-bold text-xl">The model can see this</h2>
					<ItemList items={inside} />
				</section>
				<div className="flex flex-col gap-6">
					<section className="rounded-xl border-2 border-red border-dashed @md:p-6 p-4">
						<h2 className="font-bold text-red text-xl">
							Fell out: the model cannot see this
						</h2>
						{dropped.length === 0 ? (
							<p className="mt-2">Nothing has fallen out yet.</p>
						) : (
							<ItemList items={dropped} lost />
						)}
					</section>
					<section>
						<Button tone="outline" onClick={() => setAsked(true)}>
							Ask: "What is my name?"
						</Button>
						<div aria-live="polite" className="mt-3">
							{asked && (
								<>
									<p>
										<strong>Model:</strong>{" "}
										{knowsName
											? "Your name is Ravi."
											: "I don't know your name. Can you tell me?"}
									</p>
									<p
										className={cx(
											"mt-1 font-hand text-lg leading-snug",
											knowsName ? "text-tick" : "text-red",
										)}
									>
										{knowsName
											? '"My name is Ravi" is still in the window.'
											: '"My name is Ravi" fell out, so the model never sees it.'}
									</p>
								</>
							)}
						</div>
						<p className="mt-2 text-ink-soft text-sm">
							This test question is not added to the chat.
						</p>
					</section>
				</div>
			</div>

			<Conclusion>
				{dropped.length === 0 && (
					<p>
						The model has no memory of its own. Your code sends the full chat
						again with every question, and it must fit in the window. Now
						everything fits. Keep adding.
					</p>
				)}
				{dropped.length > 0 && (
					<p>
						The model did not forget by mistake. The window was full, so your
						code stopped sending the oldest text. The model only knows what is
						in the window now.
					</p>
				)}
				{systemLost && (
					<p>
						The system prompt also fell out. The model no longer has your rules,
						so it may promise a refund. Always keep the system prompt.
					</p>
				)}
				{!knowsName && (
					<p>
						To remember a name for a long time, save it in your database, for
						example PostgreSQL. Then add it to the prompt each time.
					</p>
				)}
				<p className="text-ink-soft text-sm">
					Real windows are much bigger, often 100,000 tokens or more. Long chats
					and big documents can still fill them.
				</p>
			</Conclusion>
		</LabFrame>
	);
}
