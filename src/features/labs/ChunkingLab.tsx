import { Check, Scissors, X } from "lucide-react";
import { Fragment, useMemo, useRef, useState } from "react";
import { RangeField } from "#/components/ui/RangeField";
import { cx } from "#/lib/cx";
import { gsap, motionDuration, useGSAP } from "#/lib/gsap";
import { HandCutText } from "./HandCutText";
import {
	chunksFromCuts,
	cutIntoChunks,
	findAnswer,
	findWords,
	maxOverlap,
	type Segment,
	splitWords,
	toSegments,
} from "./logic/chunking";
import { Conclusion, choiceClass, LabFrame } from "./parts";
import { policyAnswer, policyText } from "./policy";

const words = splitWords(policyText);
const answer = findWords(words, policyAnswer);
const answerLength = answer.end - answer.start;
/** Above this size, a chunk mixes too many topics for one small question. */
const BIG_CHUNK = 70;

function segmentClass({ chunks, isAnswer }: Segment) {
	const overlaps = chunks.length > 1;
	return cx(
		"box-decoration-clone rounded-sm py-0.5",
		isAnswer
			? "bg-hi font-semibold text-on-hi"
			: overlaps
				? "bg-rule"
				: chunks[0] % 2 === 0
					? "bg-pen/15"
					: "bg-tick/20",
		overlaps && "underline decoration-2 decoration-pen underline-offset-4",
	);
}

/** Chunk numbers for a sentence: "2", "2 and 3" or "2, 3 and 4". */
function listNumbers(indexes: number[]) {
	const numbers = indexes.map((index) => index + 1);
	const last = numbers.pop();
	return numbers.length > 0
		? `${numbers.join(", ")} and ${last}`
		: String(last);
}

export default function ChunkingLab() {
	const [size, setSize] = useState(30);
	const [overlap, setOverlap] = useState(0);
	const [byHand, setByHand] = useState(false);
	const [cuts, setCuts] = useState<number[]>([]);
	const verdictRef = useRef<HTMLParagraphElement>(null);

	const { chunks, segments, whole, touching } = useMemo(() => {
		const cut = byHand
			? chunksFromCuts(words.length, cuts)
			: cutIntoChunks(words.length, size, overlap);
		return {
			chunks: cut,
			segments: toSegments(words.length, cut, answer),
			...findAnswer(cut, answer),
		};
	}, [size, overlap, byHand, cuts]);

	const isWhole = whole.length > 0;
	/** Size of the smallest chunk that has the whole answer. */
	const answerChunk = Math.min(
		...whole.map((index) => chunks[index].end - chunks[index].start),
	);
	const stored = chunks.reduce(
		(sum, chunk) => sum + chunk.end - chunk.start,
		0,
	);
	const extra = stored - words.length;
	const chunkStarts = new Map(
		chunks.map((chunk, index) => [chunk.start, index]),
	);
	const cutPoints = new Set(
		isWhole
			? []
			: chunks
					.filter(({ end }) => answer.start < end && end < answer.end)
					.map(({ end }) => end),
	);
	// Once one chunk has the whole answer, the other pieces do not matter.
	const shownChunks = isWhole ? whole.slice(0, 1) : touching;

	useGSAP(
		() => {
			if (motionDuration(1) === 0) return;
			gsap.from(verdictRef.current, {
				y: 8,
				opacity: 0,
				duration: 0.35,
				clearProps: "transform,opacity",
			});
		},
		{ scope: verdictRef, dependencies: [isWhole], revertOnUpdate: true },
	);

	return (
		<LabFrame>
			<p className="max-w-[65ch] text-lg">
				A customer asks:{" "}
				<strong>"How many days do I have to return a sale item?"</strong> Keep
				the yellow answer whole inside one chunk that is not too big.
			</p>

			<fieldset>
				<legend className="sr-only">How do you want to cut?</legend>
				<div className="flex flex-wrap gap-2">
					{[
						{ hand: false, label: "Cut by size" },
						{ hand: true, label: "Cut by hand" },
					].map((mode) => (
						<button
							key={mode.label}
							type="button"
							aria-pressed={byHand === mode.hand}
							onClick={() => setByHand(mode.hand)}
							className={choiceClass(byHand === mode.hand)}
						>
							{mode.label}
						</button>
					))}
				</div>
			</fieldset>

			<div className="grid @2xl:grid-cols-2 gap-x-8 gap-y-5" hidden={byHand}>
				<RangeField
					label="Chunk size"
					value={size}
					min={10}
					max={100}
					step={5}
					valueText={`${size} words`}
					onChange={(next) => {
						setSize(next);
						setOverlap((current) => Math.min(current, maxOverlap(next)));
					}}
				/>
				<RangeField
					label="Overlap"
					value={overlap}
					min={0}
					max={maxOverlap(size)}
					valueText={overlap === 1 ? "1 word" : `${overlap} words`}
					hint="How many words the next chunk repeats."
					onChange={setOverlap}
				/>
			</div>

			<div>
				<p
					ref={verdictRef}
					aria-live="polite"
					className="flex items-start gap-2 font-semibold text-lg"
				>
					{isWhole ? (
						<Check
							aria-hidden="true"
							className="mt-1 size-5 shrink-0 text-tick"
							strokeWidth={3}
						/>
					) : (
						<X
							aria-hidden="true"
							className="mt-1 size-5 shrink-0 text-red"
							strokeWidth={3}
						/>
					)}
					{isWhole
						? `The answer is whole inside chunk ${listNumbers(whole)}.`
						: `The answer is cut. Its parts are in chunks ${listNumbers(touching)}.`}
				</p>
				<p className="mt-1 text-ink-soft">
					{chunks.length} {chunks.length === 1 ? "chunk" : "chunks"}, {stored}{" "}
					words stored.
					{extra > 0 && ` ${extra} of them are copies from the overlap.`}
				</p>
			</div>

			<section className="rounded-xl border border-rule bg-sheet @md:p-6 p-4">
				<h2 className="mb-3 font-bold text-xl">
					{byHand
						? "Click between two words to cut there"
						: "The refund policy, cut into chunks"}
				</h2>
				{byHand && (
					<HandCutText
						words={words}
						answer={answer}
						cuts={cuts}
						onToggle={(cut) =>
							setCuts((current) =>
								current.includes(cut)
									? current.filter((item) => item !== cut)
									: [...current, cut],
							)
						}
					/>
				)}
				<p className="max-w-[65ch] leading-loose" hidden={byHand}>
					{segments.map((segment) => {
						const chunkIndex = chunkStarts.get(segment.start);
						return (
							<Fragment key={segment.start}>
								{cutPoints.has(segment.start) && (
									<span className="mx-1 inline-flex items-center gap-1 align-middle font-bold text-red text-sm">
										<Scissors aria-hidden="true" className="size-4" /> cut
									</span>
								)}
								{chunkIndex !== undefined && (
									<span className="mr-1 inline-block rounded-sm bg-ink px-1.5 font-mono text-paper text-xs leading-5">
										<span className="sr-only">Chunk </span>
										{chunkIndex + 1}
									</span>
								)}
								<span className={segmentClass(segment)}>
									{words.slice(segment.start, segment.end).join(" ")}
								</span>{" "}
							</Fragment>
						);
					})}
				</p>
				<ul
					className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm"
					hidden={byHand}
				>
					<li>
						<span className="rounded-sm bg-ink px-1.5 font-mono text-paper text-xs">
							2
						</span>{" "}
						= chunk 2 starts here
					</li>
					<li>
						<span className="bg-hi px-1 text-on-hi">yellow</span> = the answer
					</li>
					<li>
						<span className="bg-rule px-1 underline decoration-2 decoration-pen underline-offset-4">
							underlined
						</span>{" "}
						= overlap, stored in two chunks
					</li>
				</ul>
			</section>

			<section>
				<h2 className="font-bold text-xl">
					{isWhole
						? "What search can give the model"
						: "The pieces search has to choose from"}
				</h2>
				<ul className="mt-2 divide-y divide-rule border-rule border-y">
					{shownChunks.map((index) => {
						const { start, end } = chunks[index];
						const from = Math.max(start, answer.start);
						const to = Math.min(end, answer.end);
						return (
							<li
								key={index}
								className="grid @2xl:grid-cols-[11rem_1fr] gap-x-6 gap-y-1 py-3"
							>
								<div>
									<p className="font-semibold">Chunk {index + 1}</p>
									<p
										className={cx(
											"text-sm",
											isWhole ? "text-tick" : "text-red",
										)}
									>
										{isWhole
											? "has the whole answer"
											: `has ${to - from} of the ${answerLength} answer words`}
									</p>
								</div>
								<p className="max-w-[65ch]">
									{words.slice(start, from).join(" ")}{" "}
									<span className="mark font-semibold">
										{words.slice(from, to).join(" ")}
									</span>{" "}
									{words.slice(to, end).join(" ")}
								</p>
							</li>
						);
					})}
				</ul>
			</section>

			<Conclusion>
				{!isWhole && (
					<p>
						Search returns chunks, not the full document. If it returns only one
						of these pieces, the model does not get the full rule.{" "}
						{byHand
							? "Remove the cut inside the yellow sentence."
							: "Try a bigger chunk or some overlap."}
					</p>
				)}
				{isWhole && answerChunk > BIG_CHUNK && (
					<p>
						The answer is safe, but this chunk has {answerChunk - answerLength}{" "}
						other words about other topics. Big chunks are harder for search to
						match, and you pay for the extra tokens.
					</p>
				)}
				{isWhole && byHand && answerChunk <= BIG_CHUNK && (
					<p>
						Well cut. This chunk is about one topic, so search can match it
						easily. In real code you get close to this when you cut at headings
						and paragraphs first, and by size only when a part is too long.
					</p>
				)}
				{isWhole && !byHand && size <= BIG_CHUNK && overlap > 0 && (
					<p>
						Overlap repeats some words, so a sentence near a cut is more often
						whole in one of the two chunks. The price is {extra} extra words to
						store.
					</p>
				)}
				{isWhole && !byHand && size <= BIG_CHUNK && overlap === 0 && (
					<p>
						This size works, but partly by luck: no cut falls inside this
						sentence. Another question may have its answer on a cut. A little
						overlap makes that less likely.
					</p>
				)}
				<p>
					There is no perfect size for every document. Test a few sizes with
					real questions.
				</p>
				<p className="text-ink-soft text-sm">
					This lab counts words to keep it simple. Real tools often count tokens
					or characters, and try to cut between sentences.
				</p>
			</Conclusion>
		</LabFrame>
	);
}
