import { useRef, useState } from "react";
import { useFlip } from "#/components/play/useFlip";
import { Knob } from "#/components/ui/Knob";
import { cx } from "#/lib/cx";
import { useStars } from "#/lib/stars";
import {
	answerPlace,
	bestCount,
	countRight,
	mixRankings,
	questions,
} from "./mixSearch";
import {
	Conclusion,
	choiceClass,
	Goal,
	LabFrame,
	Live,
	Verdict,
	win,
} from "./parts";

const SHOWN = 4;

function mixName(meaning: number) {
	if (meaning === 0) return "words";
	if (meaning === 1) return "meaning";
	return `${Math.round(meaning * 100)}%`;
}

export default function MixSearchGame() {
	const [meaning, setMeaning] = useState(0);
	const [questionId, setQuestionId] = useState(questions[0].id);
	const list = useRef<HTMLOListElement>(null);
	const dial = useRef<HTMLDivElement>(null);
	const remember = useFlip(list);
	const stars = useStars();

	const question =
		questions.find((item) => item.id === questionId) ?? questions[0];
	const rows = mixRankings(question, meaning).slice(0, SHOWN);
	const right = countRight(meaning);
	const place = answerPlace(question, meaning);

	function turn(next: number) {
		if (next === meaning) return;
		remember();
		setMeaning(next);
		if (
			countRight(next) === bestCount &&
			right < bestCount &&
			!stars["mix-search"]
		)
			win("mix-search", dial.current);
	}

	return (
		<LabFrame>
			<Goal drag={false}>
				Turn the dial between word search and meaning search. Try to put the
				right text on top for as many questions as you can.
			</Goal>
			<div className="grid @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] items-start gap-10">
				<div className="flex flex-col gap-8">
					<div ref={dial}>
						<Knob
							label="Share of meaning"
							value={meaning}
							min={0}
							max={1}
							step={0.1}
							onChange={turn}
							valueText={mixName(meaning)}
							hint="Left: only words count. Right: only meaning counts."
						/>
					</div>
					<p aria-live="polite" className="text-2xl">
						<strong className="text-4xl tabular-nums">
							{right} of {questions.length}
						</strong>{" "}
						questions have the right text on top.
					</p>
					<fieldset>
						<legend className="mb-2 font-semibold">Look at one question</legend>
						<div className="flex flex-col gap-2">
							{questions.map((item) => {
								const now = answerPlace(item, meaning);
								return (
									<button
										key={item.id}
										type="button"
										aria-pressed={item.id === questionId}
										onClick={() => setQuestionId(item.id)}
										className={choiceClass(
											item.id === questionId,
											"flex items-center justify-between gap-4",
										)}
									>
										<span>{item.text}</span>
										<span className="shrink-0 font-semibold text-sm">
											{now === 1
												? "on top"
												: now
													? `place ${now}`
													: "not found"}
										</span>
									</button>
								);
							})}
						</div>
					</fieldset>
				</div>
				<section aria-label="Search results">
					<h2 className="font-bold text-2xl">Results for "{question.text}"</h2>
					<ol ref={list} className="mt-4 flex flex-col gap-3">
						{rows.map((row, index) => {
							const isAnswer = row.id === question.answer;
							return (
								<li
									key={row.id}
									data-flip-id={`${question.id}-${row.id}`}
									className={cx(
										"grid grid-cols-[2rem_1fr] gap-x-3 rounded-lg border-2 px-4 py-3",
										isAnswer
											? "border-on-hi bg-hi text-on-hi"
											: "border-track bg-sheet",
									)}
								>
									<span className="font-extrabold text-2xl tabular-nums">
										{index + 1}
									</span>
									<span>
										<span className="block font-semibold text-lg leading-snug">
											{row.text}
										</span>
										<span className="block text-sm">
											{isAnswer && <strong>The right one. </strong>}
											{row.wordPlace
												? `Place ${row.wordPlace} by words`
												: "No shared word"}
											, place {row.meaningPlace} by meaning
										</span>
									</span>
								</li>
							);
						})}
					</ol>
					{(place === null || place > SHOWN) && (
						<p className="mt-4 text-red">
							The right text is{" "}
							{place ? `down at place ${place}` : "not in the list"}, so the
							model would never read it.
						</p>
					)}
				</section>
			</div>
			<Live follow={false}>
				{right === bestCount && (
					<Verdict
						good
						title={`${bestCount} of ${questions.length} is the best this mix can do.`}
					>
						<p>
							Words alone find the codes. Meaning alone finds "dirty sneakers".
							Only a mix finds both.
						</p>
						<p>
							"Paisa wapas kab milega?" fails at every setting. It has no
							English word, and this small search model reads Hinglish badly.
							The fix is query rewriting: let a model turn it into "When will I
							get my money back?" first.
						</p>
					</Verdict>
				)}
			</Live>
			<Conclusion>
				<p>
					This is hybrid search. You join the two lists by place, not by score,
					because the two kinds of score cannot be compared.
				</p>
				<p className="text-ink-soft text-sm">
					The rankings are real: BM25 for words, and the bge-m3 model for
					meaning. Five questions are too few to choose a setting for a real
					app. Test with 30 or more of your own.
				</p>
			</Conclusion>
		</LabFrame>
	);
}
