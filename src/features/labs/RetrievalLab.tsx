import { Check } from "lucide-react";
import { useRef, useState } from "react";
import { RangeField } from "#/components/ui/RangeField";
import { cx } from "#/lib/cx";
import { gsap, motionDuration, useGSAP } from "#/lib/gsap";
import {
	type Match,
	type Question,
	type RetrievalData,
	rankDocs,
} from "./logic/retrieval";
import { Conclusion, choiceClass, LabFrame, Switch } from "./parts";
import rawData from "./retrieval-data.json";

/** Real vectors from bge-m3. Rebuild with scripts/build-retrieval-data.py. */
const data: RetrievalData = rawData;
/** Chosen by looking at these scores: right answers are above it, the question with no answer is below it. */
const SCORE_LIMIT = 0.5;

type Result = Match & { accepted: boolean };

const at = (value: number) => `${value * 100}%`;

function MeaningMap({
	question,
	results,
}: {
	question: Question;
	results: Result[];
}) {
	const scope = useRef<HTMLDivElement>(null);
	const [read, setRead] = useState<number | null>(null);
	const readDoc = data.docs.find((doc) => doc.id === read);
	const previous = useRef<{ question: string; count: number } | null>(null);
	const found = new Map(results.map((result) => [result.doc.id, result]));
	const count = results.length;

	// A new question redraws every line. A bigger k draws only the lines that were added.
	useGSAP(
		() => {
			const last = previous.current;
			previous.current = { question: question.id, count };
			if (!last || motionDuration(1) === 0) return;
			const isNewQuestion = last.question !== question.id;
			const lines = gsap.utils
				.toArray<SVGLineElement>("line", scope.current)
				.slice(isNewQuestion ? 0 : last.count);
			if (lines.length === 0) return;
			// Each line has pathLength 1, so an offset of 1 hides it and 0 shows all of it.
			gsap.fromTo(
				lines,
				{ strokeDasharray: "1 1", strokeDashoffset: 1 },
				{
					strokeDashoffset: 0,
					duration: 0.45,
					delay: isNewQuestion ? 0.35 : 0,
					stagger: 0.12,
					clearProps: "strokeDasharray,strokeDashoffset",
				},
			);
		},
		{ scope, dependencies: [question.id, count] },
	);

	const summary = results
		.map(({ doc, score }) => `number ${doc.id} with score ${score.toFixed(3)}`)
		.join(", ");

	return (
		<figure>
			<div
				ref={scope}
				role="img"
				aria-label={`Map of ${data.docs.length} sentences. Lines go from the question to ${summary}.`}
				className="relative @xl:aspect-[4/3] aspect-square w-full overflow-clip rounded-xl border border-rule bg-sheet"
			>
				<div className="absolute inset-6">
					<svg
						aria-hidden="true"
						className="absolute inset-0 size-full overflow-visible"
					>
						{results.map(({ doc, accepted }) => (
							<line
								key={`${question.id}-${doc.id}`}
								x1={at(question.x)}
								y1={at(question.y)}
								x2={at(doc.x)}
								y2={at(doc.y)}
								pathLength={1}
								strokeWidth={accepted ? 3 : 2}
								strokeDasharray={accepted ? undefined : "0.06 0.05"}
								className={accepted ? "stroke-pen" : "stroke-red"}
							/>
						))}
					</svg>
					{data.docs.map((doc) => {
						const result = found.get(doc.id);
						return (
							<span
								key={doc.id}
								onPointerEnter={() => setRead(doc.id)}
								className={cx(
									read === doc.id && "z-10 scale-130",
									"-translate-1/2 absolute grid size-7 place-items-center rounded-full border-2 font-mono text-xs transition-[color,background-color,scale] duration-200 motion-reduce:transition-none",
									!result && "border-track bg-sheet text-ink",
									result?.accepted && "border-pen bg-pen font-bold text-on-pen",
									result &&
										!result.accepted &&
										"border-red border-dashed bg-sheet font-bold text-red",
								)}
								style={{ left: at(doc.x), top: at(doc.y) }}
							>
								{doc.id}
							</span>
						);
					})}
					<div
						className="pointer-events-none absolute inset-0 transition-transform duration-500 ease-pen motion-reduce:transition-none"
						style={{
							transform: `translate(${at(question.x)}, ${at(question.y)})`,
						}}
					>
						<span className="-translate-1/2 absolute top-0 left-0 grid size-8 place-items-center rounded-lg bg-hi font-bold text-lg text-on-hi">
							?
						</span>
					</div>
				</div>
			</div>
			<p className="mt-3 flex min-h-14 items-center rounded-lg border-2 border-track px-4 py-2 font-semibold leading-snug">
				{readDoc
					? `${readDoc.id}: ${readDoc.text}`
					: "Move over a number to read its sentence."}
			</p>
			<figcaption className="mt-2 text-ink-soft text-sm">
				The yellow ? is your question. Each number is one sentence. The real
				search uses {data.dimensions} numbers for each sentence. This flat map
				keeps only {Math.round(data.keptBy2d * 100)}% of the differences, and
				dots that would cover each other are moved apart. So trust the scores,
				not the distance you see.
			</figcaption>
		</figure>
	);
}

function ResultList({
	question,
	results,
}: {
	question: Question;
	results: Result[];
}) {
	return (
		<ol className="divide-y divide-rule border-rule border-y">
			{results.map(({ doc, score, accepted }) => (
				<li key={doc.id} className="grid grid-cols-[2.5rem_1fr] gap-x-3 py-3">
					<span className="font-mono text-sm leading-7">
						<span className="sr-only">Sentence </span>
						{doc.id}
					</span>
					<div>
						<p
							className={cx(
								"leading-snug",
								!accepted && "text-red line-through",
							)}
						>
							{doc.text}
						</p>
						<div className="mt-1.5 flex items-center gap-3">
							<span aria-hidden="true" className="block h-2 flex-1 bg-rule/50">
								<span
									className={cx(
										"block h-full origin-left transition-transform duration-300 ease-pen motion-reduce:transition-none",
										accepted ? "bg-pen" : "bg-red",
									)}
									style={{ transform: `scaleX(${score})` }}
								/>
							</span>
							<span
								className={cx(
									"font-mono text-sm tabular-nums",
									!accepted && "text-red",
								)}
							>
								score {score.toFixed(3)}
								{!accepted && ", too low"}
							</span>
						</div>
						{doc.id === question.answer && (
							<p className="mt-1.5 flex items-center gap-1.5 font-semibold text-sm text-tick">
								<Check aria-hidden="true" className="size-4" strokeWidth={3} />{" "}
								This one answers the question
							</p>
						)}
					</div>
				</li>
			))}
		</ol>
	);
}

function describeResult(question: Question, results: Result[], place: number) {
	const found =
		results.length === 1 ? "1 sentence" : `${results.length} sentences`;
	if (results.every((result) => !result.accepted))
		return 'All scores are too low, so the app says: "I don\'t know."';
	if (question.answer === null)
		return `No sentence answers this question. Search still returned ${found}.`;
	if (place > results.length) {
		return `Search returned ${found}, but the right one is at place ${place}. The model will not see it. Make k bigger.`;
	}
	return `Search returned ${found}. The right one is at place ${place}.`;
}

export default function RetrievalLab() {
	const [questionId, setQuestionId] = useState(data.questions[0].id);
	const [k, setK] = useState(3);
	const [useLimit, setUseLimit] = useState(false);

	const question =
		data.questions.find((item) => item.id === questionId) ?? data.questions[0];
	const ranked = rankDocs(data.docs, question.scores);
	const results = ranked.slice(0, k).map((match) => ({
		...match,
		accepted: !useLimit || match.score >= SCORE_LIMIT,
	}));
	const place =
		ranked.findIndex((match) => match.doc.id === question.answer) + 1;

	return (
		<LabFrame>
			<fieldset>
				<legend className="mb-2 font-semibold">Choose a question</legend>
				<div className="grid @2xl:grid-cols-2 gap-2">
					{data.questions.map((item) => (
						<button
							key={item.id}
							type="button"
							aria-pressed={item.id === question.id}
							className={choiceClass(item.id === question.id)}
							onClick={() => setQuestionId(item.id)}
						>
							<span lang={item.lang}>{item.text}</span>
							{item.meaning && (
								<span className="block text-sm">
									In English: {item.meaning}
								</span>
							)}
						</button>
					))}
				</div>
			</fieldset>

			<div className="grid @2xl:grid-cols-2 items-start gap-x-8 gap-y-5">
				<RangeField
					label="How many sentences to return (k)"
					value={k}
					min={1}
					max={5}
					hint="The model reads only these sentences."
					onChange={setK}
				/>
				<Switch
					label={`Refuse scores under ${SCORE_LIMIT.toFixed(2)}`}
					hint="On: if nothing is good enough, the app says that it does not know."
					checked={useLimit}
					onChange={setUseLimit}
				/>
			</div>

			<div className="grid @3xl:grid-cols-[1.2fr_1fr] items-start gap-8">
				<MeaningMap question={question} results={results} />
				<section>
					<h2 className="font-bold text-xl">What search returned</h2>
					<p aria-live="polite" className="mt-1 mb-3">
						{describeResult(question, results, place)}
					</p>
					<ResultList question={question} results={results} />
				</section>
			</div>

			<details>
				<summary className="min-h-11 cursor-pointer py-2.5 font-semibold text-pen hover:text-ink">
					Read all {data.docs.length} sentences
				</summary>
				<ol className="mt-2 max-w-[65ch] list-decimal space-y-1 pl-8">
					{data.docs.map((doc) => (
						<li key={doc.id}>{doc.text}</li>
					))}
				</ol>
			</details>

			<Conclusion>
				{question.answer === null ? (
					<>
						<p>
							Search always returns the closest sentences, even when none of
							them is an answer. Here the best score is only{" "}
							{ranked[0].score.toFixed(3)}. If you send these to the model, it
							may invent an answer.
						</p>
						<p>
							{useLimit
								? 'The score limit stopped that. Also tell the model in the prompt: "If the answer is not in the text, say that you do not know."'
								: "Turn on the score limit above to see one way to stop this."}
						</p>
					</>
				) : (
					<p>
						Search compares meaning, not exact words.{" "}
						{question.lang === "en"
							? `The best sentence has a score of ${ranked[0].score.toFixed(3)}.`
							: "This question is in Hindi and the sentences are in English, but the right one is still found."}
						{place > 1 &&
							` The right sentence is at place ${place}, not 1. That is why RAG apps send more than one result.`}
					</p>
				)}
				<p className="text-ink-soft text-sm">
					The scores are real. They come from the {data.model} model and show
					cosine similarity: a higher number means a closer meaning. The limit{" "}
					{SCORE_LIMIT.toFixed(2)} fits this small example only. Choose yours by
					testing real questions.
				</p>
			</Conclusion>
		</LabFrame>
	);
}
