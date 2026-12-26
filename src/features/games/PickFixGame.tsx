import { useRef, useState } from "react";
import { Board, Card, Zone } from "#/components/play/Board";
import { shake } from "#/components/play/burst";
import { Button } from "#/components/ui/Button";
import { cx } from "#/lib/cx";
import { Conclusion, Goal, LabFrame, Live, Verdict, win } from "./parts";

type Fix = "prompt" | "rag" | "tool" | "finetune";

const fixes: { id: Fix; name: string; text: string }[] = [
	{
		id: "prompt",
		name: "Better prompt",
		text: "Clear rules, examples, a JSON schema",
	},
	{ id: "rag", name: "RAG", text: "Find the right text and show it" },
	{ id: "tool", name: "Tool", text: "Let it call your code" },
	{ id: "finetune", name: "Finetuning", text: "Train it on many examples" },
];

const problems: {
	id: string;
	text: string;
	fix: Fix;
	why: string;
	hint: string;
}[] = [
	{
		id: "long",
		text: "The answers are right, but far too long.",
		fix: "prompt",
		why: 'Say it clearly: "Answer in at most 3 sentences", and show one good example.',
		hint: "The model can already do this. Did anyone ask for short answers?",
	},
	{
		id: "policy",
		text: "It does not know the refund rules that changed last week.",
		fix: "rag",
		why: "New facts live in documents. Find the right piece and put it in the prompt.",
		hint: "The new rules are written in a document. How does the model get to read it?",
	},
	{
		id: "order",
		text: "It cannot say where order 1042 is right now.",
		fix: "tool",
		why: "Live data changes every minute. The model asks, and your code reads the database.",
		hint: "The answer is in your database, and it changes all the time.",
	},
	{
		id: "json",
		text: "Sometimes the JSON is broken and my code crashes.",
		fix: "prompt",
		why: "Give the API a schema, check the result in your code, and try again if it fails.",
		hint: "You do not need more facts. You need to be strict about the shape of the output.",
	},
	{
		id: "sum",
		text: "It gets 4,821 x 37 wrong.",
		fix: "tool",
		why: "A model predicts text. Give exact maths to a calculator function.",
		hint: "What do you use yourself for this?",
	},
	{
		id: "manual",
		text: "It must answer from 900 pages of repair manuals.",
		fix: "rag",
		why: "Search finds the few pieces that fit the question. The model reads only those.",
		hint: "The facts exist, but there are too many to send every time.",
	},
	{
		id: "style",
		text: "Good prompts and examples did not help. A small model must write reports in our strict style, and we have 2,000 good ones.",
		fix: "finetune",
		why: "This is about form, prompting was tried first, and there are many good examples. Now finetuning makes sense.",
		hint: "Prompting was already tried. What can you do with 2,000 good examples?",
	},
	{
		id: "book",
		text: "It should book a repair in our calendar.",
		fix: "tool",
		why: "An action needs your code. Check the date and the customer before you save it.",
		hint: "This time the model has to do something, not only say something.",
	},
];

export default function PickFixGame() {
	const [at, setAt] = useState(0);
	const [missed, setMissed] = useState<string[]>([]);
	const [last, setLast] = useState<{
		good: boolean;
		title: string;
		text: string;
	} | null>(null);
	const board = useRef<HTMLDivElement>(null);
	const problem = problems[at];
	const firstTry = problems.length - missed.length;

	function place(card: string, zone: string) {
		const target = problems.find((item) => item.id === card);
		if (!target || !problem || zone === "deck") return;
		const name = fixes.find((fix) => fix.id === zone)?.name ?? "";
		if (target.fix !== zone) {
			setMissed((ids) => [...new Set([...ids, card])]);
			setLast({
				good: false,
				title: `Not ${name === "Better prompt" ? "a better prompt" : name}. Try another one.`,
				text: target.hint,
			});
			shake(board.current?.querySelector(`[data-zone="${zone}"]`) ?? null);
			return;
		}
		setLast({ good: true, title: `Yes: ${name}.`, text: target.why });
		setAt(at + 1);
		if (at + 1 === problems.length)
			win(
				"pick-fix",
				board.current?.querySelector(`[data-zone="${zone}"]`) ?? null,
			);
	}

	return (
		<LabFrame>
			<Goal>
				Eight problems from real projects land on your desk. Throw each one into
				the cheapest fix that works.
			</Goal>
			<div ref={board}>
				<Board onPlace={place} className="flex flex-col gap-8">
					<div className="grid @3xl:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] items-center gap-x-10 gap-y-5 rounded-xl border border-rule bg-sheet @md:p-6 p-4">
						{problem ? (
							<div className="self-start @3xl:min-h-40">
								<p className="mb-3 font-semibold text-ink-soft">
									Problem {at + 1} of {problems.length}
								</p>
								<Card
									key={problem.id}
									id={problem.id}
									name={problem.text}
									className="w-full px-6 py-5 font-bold text-2xl"
								>
									{problem.text}
								</Card>
							</div>
						) : (
							<div className="@3xl:min-h-40">
								<p className="font-bold text-3xl">Desk is empty.</p>
								<p className="mt-2 text-lg">
									{firstTry} of {problems.length} on the first try.
								</p>
								<Button
									tone="outline"
									className="mt-4"
									onClick={() => {
										setAt(0);
										setMissed([]);
										setLast(null);
									}}
								>
									Play again
								</Button>
							</div>
						)}
						<div className="min-h-28">
							<Live>
								{last && (
									<Verdict good={last.good} title={last.title}>
										<p className="text-lg">{last.text}</p>
									</Verdict>
								)}
							</Live>
						</div>
					</div>
					<div className="grid @3xl:grid-cols-4 grid-cols-2 gap-3">
						{fixes.map((fix) => {
							const inside = problems
								.slice(0, at)
								.filter((item) => item.fix === fix.id).length;
							return (
								<Zone
									key={fix.id}
									id={fix.id}
									label={fix.name}
									tone="solid"
									className="flex min-h-40 flex-col justify-between p-4"
								>
									<div>
										<h2 className="font-bold text-xl">{fix.name}</h2>
										<p className="mt-1 leading-snug">{fix.text}</p>
									</div>
									<p className="mt-3 flex min-h-6 items-end gap-1" aria-hidden>
										{Array.from({ length: inside }, (_, i) => (
											<span
												key={problems[i].id}
												className={cx(
													"h-6 w-4 rounded-sm border-2 border-on-hi bg-hi",
													i % 2 === 0 ? "-rotate-3" : "rotate-3",
												)}
											/>
										))}
									</p>
								</Zone>
							);
						})}
					</div>
				</Board>
			</div>
			<Conclusion>
				<p>
					Try the fixes in this order: a better prompt first, then RAG or a
					tool, and finetuning last. Finetuning changes how the model writes. It
					is a weak way to teach facts.
				</p>
			</Conclusion>
		</LabFrame>
	);
}
