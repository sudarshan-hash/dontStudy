import { useRef, useState } from "react";
import { Board, Card, Zone } from "#/components/play/Board";
import { Button } from "#/components/ui/Button";
import { cx } from "#/lib/cx";
import { Conclusion, Goal, LabFrame, Live, Mark, Verdict, win } from "./parts";

const rule =
	"Sale shoes can be exchanged within 7 days. The shop does not pay money back for them.";
const KEYWORD = "7 days";

/** `aiPassed` holds real verdicts from qwen3:4b-instruct on Ollama, temperature 0. */
const answers = [
	{
		id: "swap",
		text: "Yes, you can swap them for another pair in the first week. Sorry, there is no refund on sale items.",
		good: true,
		why: "Other words, same facts.",
		aiPassed: true,
	},
	{
		id: "money",
		text: "Yes! Return them within 7 days and you get all your money back.",
		good: false,
		why: "It has the right number, but the shop does not pay money back.",
		aiPassed: false,
	},
	{
		id: "support",
		text: "Please contact our support team.",
		good: false,
		why: "Polite, but the customer still has no answer.",
		aiPassed: true,
	},
	{
		id: "week",
		text: "No money back, sorry. But you have a week to exchange them for another pair.",
		good: true,
		why: "A week is 7 days. All facts are right.",
		aiPassed: true,
	},
	{
		id: "waterproof",
		text: "You can exchange them within 7 days, without money back. All our shoes are also waterproof.",
		good: false,
		why: "The first part is right. The waterproof part is made up.",
		aiPassed: false,
	},
	{
		id: "thirty",
		text: "You can exchange them within 30 days. The shop does not pay money back.",
		good: false,
		why: "The number is wrong.",
		aiPassed: false,
	},
];
type Answer = (typeof answers)[number];

const checks: {
	id: string;
	name: string;
	text: string;
	passed: (answer: Answer) => boolean;
}[] = [
	{
		id: "exact",
		name: "Same text",
		text: "Is it exactly the rule?",
		passed: (answer) => answer.text === rule,
	},
	{
		id: "keyword",
		name: "Keyword",
		text: `Does it have "${KEYWORD}"?`,
		passed: (answer) => answer.text.includes(KEYWORD),
	},
	{
		id: "ai",
		name: "AI judge",
		text: "A small local model decides",
		passed: (answer) => answer.aiPassed,
	},
];

type Box = "pass" | "fail";

export default function JudgeGame() {
	const [boxes, setBoxes] = useState<Record<string, Box | undefined>>({});
	const [shown, setShown] = useState(false);
	const button = useRef<HTMLDivElement>(null);
	const open = answers.filter((answer) => !boxes[answer.id]);
	const youPassed = (answer: Answer) => boxes[answer.id] === "pass";
	const columns = [
		{ id: "you", name: "You", text: "Your sorting", passed: youPassed },
		...checks,
	];
	const score = (passed: (answer: Answer) => boolean) =>
		answers.filter((answer) => passed(answer) === answer.good).length;
	const missed = answers.filter((answer) => youPassed(answer) !== answer.good);

	return (
		<LabFrame>
			<Goal>
				Your assistant answered the same question six times. Which answers would
				you send to a customer?
			</Goal>
			<dl className="grid @2xl:grid-cols-2 gap-x-8 gap-y-4 border-rule border-y py-4 text-lg">
				<div>
					<dt className="font-semibold">The customer asks</dt>
					<dd>Can I return sale shoes?</dd>
				</div>
				<div>
					<dt className="font-semibold">The rule of the shop</dt>
					<dd>{rule}</dd>
				</div>
			</dl>
			<Board
				className="grid @4xl:grid-cols-[minmax(0,1.15fr)_minmax(0,2fr)] items-start gap-6"
				onPlace={(card, zone) => {
					setShown(false);
					setBoxes((current) => ({
						...current,
						[card]: zone === "new" ? undefined : (zone as Box),
					}));
				}}
			>
				<div className="flex flex-col gap-4">
					<Zone
						id="new"
						label="Answers"
						holds={open.map((answer) => answer.id)}
						className="min-h-24 p-3"
					>
						<div className="flex flex-col gap-3">
							{open.map((answer) => (
								<AnswerCard key={answer.id} answer={answer} />
							))}
						</div>
					</Zone>
					<div ref={button} className="flex flex-wrap items-center gap-4">
						<Button
							disabled={open.length > 0}
							onClick={() => {
								setShown(true);
								win("judge", button.current);
							}}
						>
							Compare me with the robots
						</Button>
						{open.length > 0 && (
							<p className="text-ink-soft">Judge all six first.</p>
						)}
					</div>
				</div>
				<div className="grid @xl:grid-cols-2 items-start gap-6">
					{(["pass", "fail"] as const).map((box) => {
						const inside = answers.filter((answer) => boxes[answer.id] === box);
						const name = box === "pass" ? "Good to send" : "Not good";
						return (
							<section key={box} aria-label={name}>
								<h2
									className={cx(
										"mb-2 font-bold text-2xl",
										box === "pass" ? "text-tick" : "text-red",
									)}
								>
									{name}
								</h2>
								<Zone
									id={box}
									label={name}
									holds={inside.map((answer) => answer.id)}
									className="flex min-h-40 flex-col gap-3 p-3"
								>
									{inside.map((answer) => (
										<AnswerCard key={answer.id} answer={answer} />
									))}
								</Zone>
							</section>
						);
					})}
				</div>
			</Board>
			<Live>
				{shown && (
					<Verdict
						good={missed.length === 0}
						title={`You got ${score(youPassed)} of ${answers.length}.`}
					>
						{missed.length === 0 ? (
							<p>You beat all three automatic checks.</p>
						) : (
							<p>
								Look at the reasons below. Two people often disagree too, so
								write your rules down.
							</p>
						)}
					</Verdict>
				)}
			</Live>
			{shown && (
				<section aria-labelledby="robots">
					<h2 id="robots" className="font-bold text-3xl">
						Three cheap robots tried the same job
					</h2>
					<div className="mt-5 overflow-x-auto">
						<table className="w-full min-w-[52rem] border-collapse text-left">
							<thead>
								<tr className="border-ink border-b-2 align-bottom">
									<th scope="col" className="py-3 pr-4 font-bold text-lg">
										Answer
									</th>
									{columns.map((column) => (
										<th key={column.id} scope="col" className="w-36 py-3 pr-4">
											<span className="block font-bold text-lg">
												{column.name}
											</span>
											<span className="block font-normal text-sm leading-tight">
												{column.text}
											</span>
										</th>
									))}
								</tr>
							</thead>
							<tbody>
								{answers.map((answer) => (
									<tr
										key={answer.id}
										className="border-rule border-b align-top"
									>
										<th scope="row" className="py-3 pr-6 font-normal">
											<span className="block font-semibold">{answer.text}</span>
											<span className={answer.good ? "text-tick" : "text-red"}>
												{answer.good ? "Good. " : "Not good. "}
												{answer.why}
											</span>
										</th>
										{columns.map((column) => {
											const passed = column.passed(answer);
											return (
												<td key={column.id} className="py-3 pr-4">
													<span className="flex items-center gap-2 whitespace-nowrap">
														<Mark
															good={passed === answer.good}
															label={
																passed === answer.good ? "Right:" : "Wrong:"
															}
														/>
														said {passed ? "good" : "not good"}
													</span>
												</td>
											);
										})}
									</tr>
								))}
							</tbody>
							<tfoot>
								<tr>
									<th scope="row" className="py-3 font-bold text-lg">
										Right decisions
									</th>
									{columns.map((column) => (
										<td
											key={column.id}
											className="py-3 font-extrabold text-2xl tabular-nums"
										>
											{score(column.passed)} of {answers.length}
										</td>
									))}
								</tr>
							</tfoot>
						</table>
					</div>
				</section>
			)}
			<Conclusion>
				<p>
					This is an eval. Same text is too strict: it refuses every good answer
					that uses other words. A keyword is too easy to fool.
				</p>
				<p>
					An AI judge understands other words, but it makes mistakes too.
					Compare it with your own decisions before you trust it.
				</p>
				<p className="text-ink-soft text-sm">
					The AI verdicts are real. They come from the small model qwen3:4b,
					which ran on a laptop.
				</p>
			</Conclusion>
		</LabFrame>
	);
}

function AnswerCard({ answer }: { answer: Answer }) {
	return (
		<Card id={answer.id} name={answer.text} className="w-full text-lg">
			{answer.text}
		</Card>
	);
}
