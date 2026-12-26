import { useMemo, useRef, useState } from "react";
import { Button } from "#/components/ui/Button";
import { Knob } from "#/components/ui/Knob";
import { RangeField } from "#/components/ui/RangeField";
import { cx } from "#/lib/cx";
import { gsap, motionDuration, useGSAP } from "#/lib/gsap";
import { type Chance, pickIndex, wordChances } from "./logic/sampling";
import { Conclusion, LabFrame } from "./parts";

const candidates = [
	{ word: "Brew", score: 4 },
	{ word: "Bean", score: 3.2 },
	{ word: "Corner", score: 2.6 },
	{ word: "Sunrise", score: 2 },
	{ word: "Luna", score: 1.2 },
	{ word: "Banana", score: -0.5 },
];
const scores = candidates.map((candidate) => candidate.score);
const noPicks = candidates.map(() => 0);
const ROUND = 20;

function percent(chance: number) {
	if (chance > 0 && chance < 0.01) return "under 1%";
	return `${Math.round(chance * 100)}%`;
}

/** Marks in groups of five, as people count on paper. The number next to them says the same. */
function TallyMarks({ count }: { count: number }) {
	const groups = Array.from({ length: Math.ceil(count / 5) }, (_, i) => ({
		id: i,
		marks: Math.min(5, count - i * 5),
	}));
	return (
		<span className="inline-flex flex-wrap gap-1.5 text-pen">
			{groups.map((group) => (
				<svg
					aria-hidden="true"
					key={group.id}
					viewBox="0 0 24 18"
					className="h-4.5 w-6"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
				>
					{[4, 9, 14, 19].slice(0, group.marks).map((x) => (
						<line
							key={x}
							x1={x}
							y1="2"
							x2={x - 1}
							y2="16"
							strokeLinecap="round"
						/>
					))}
					{group.marks === 5 && (
						<line x1="1" y1="14" x2="22" y2="4" strokeLinecap="round" />
					)}
				</svg>
			))}
		</span>
	);
}

function describePicks(tally: number[], lastWord: string | null) {
	const total = tally.reduce((sum, count) => sum + count, 0);
	if (total === 0) return "No words picked yet.";
	const parts = candidates.flatMap(({ word }, i) =>
		tally[i] > 0 ? [`${word} ${tally[i]}`] : [],
	);
	const counts = `${total} ${total === 1 ? "pick" : "picks"} so far: ${parts.join(", ")}.`;
	return lastWord ? `The model picked ${lastWord}. ${counts}` : counts;
}

function Meaning({
	temperature,
	chances,
}: {
	temperature: number;
	chances: Chance[];
}) {
	const removed = candidates
		.filter((_, i) => !chances[i].kept)
		.map((candidate) => candidate.word);
	// After top-p the share changes for a second reason, so the number would confuse here.
	const share =
		removed.length === 0 ? ` Brew now has ${percent(chances[0].after)}.` : "";
	return (
		<>
			{temperature === 0 && (
				<p>
					At temperature 0 the model always takes the top word. You get the same
					word every time. Use a low temperature for facts, JSON and code.
				</p>
			)}
			{temperature > 0 && temperature < 0.7 && (
				<p>
					At a low temperature the top word wins most of the time.{share} Use a
					low temperature for facts, JSON and code.
				</p>
			)}
			{temperature >= 0.7 && temperature <= 1.2 && (
				<p>
					Near temperature 1 the chances stay close to what the model learned.
					{share} Other words also win sometimes. That is why the same question
					gets different answers.
				</p>
			)}
			{temperature > 1.2 && (
				<p>
					At a high temperature the chances come closer together, so strange
					words win more often.{share} This can help with new ideas, but it is
					bad for facts.
				</p>
			)}
			{temperature === 0 && (
				<p>Top-p changes nothing here, because one word already has 100%.</p>
			)}
			{removed.length > 0 && (
				<p>
					Top-p removed {removed.join(", ")}. The words that are left share the
					full 100%, so a removed word can never be picked.
				</p>
			)}
		</>
	);
}

export default function TemperatureLab() {
	const [temperature, setTemperature] = useState(0.8);
	const [topP, setTopP] = useState(1);
	const [tally, setTally] = useState(noPicks);
	const [picked, setPicked] = useState<{ word: string } | null>(null);
	const blankRef = useRef<HTMLSpanElement>(null);

	const chances = useMemo(
		() => wordChances(scores, temperature, topP),
		[temperature, topP],
	);
	const finalChances = chances.map((chance) => chance.after);

	useGSAP(
		() => {
			if (!picked || motionDuration(1) === 0) return;
			gsap.from(blankRef.current, {
				scale: 0.7,
				rotation: -4,
				opacity: 0,
				duration: 0.35,
				ease: "back.out(2)",
			});
		},
		{ scope: blankRef, dependencies: [picked], revertOnUpdate: true },
	);

	// Old picks came from old chances, so a new setting starts a new count.
	function clearPicks() {
		setTally(noPicks);
		setPicked(null);
	}

	function pickOne() {
		const index = pickIndex(finalChances, Math.random());
		setTally((counts) =>
			counts.map((count, i) => (i === index ? count + 1 : count)),
		);
		setPicked({ word: candidates[index].word });
	}

	function pickRound() {
		const counts = [...noPicks];
		for (let i = 0; i < ROUND; i++)
			counts[pickIndex(finalChances, Math.random())] += 1;
		setTally(counts);
		setPicked(null);
	}

	return (
		<LabFrame>
			<div className="grid @2xl:grid-cols-2 items-center gap-x-12 gap-y-6">
				<Knob
					label="Temperature"
					value={temperature}
					min={0}
					max={2}
					step={0.1}
					valueText={temperature.toFixed(1)}
					hint="Low: the safe word wins. High: strange words get a chance."
					onChange={(value) => {
						setTemperature(value);
						clearPicks();
					}}
				/>
				<RangeField
					label="Top-p"
					value={topP}
					min={0.1}
					max={1}
					step={0.05}
					valueText={topP.toFixed(2)}
					hint="Keep the most likely words until their chances add up to this number. Remove the rest."
					onChange={(value) => {
						setTopP(value);
						clearPicks();
					}}
				/>
			</div>

			<section
				className="flex flex-col gap-5 rounded-xl border border-rule bg-sheet @md:p-6 p-4"
				aria-label="Next word"
			>
				<p className="text-xl">
					The coffee shop is called{" "}
					<span
						ref={blankRef}
						className={cx(
							"inline-block",
							picked ? "mark font-semibold" : "text-ink-soft",
						)}
					>
						{picked ? picked.word : "___"}
					</span>
				</p>

				<ul>
					{candidates.map(({ word, score }, i) => {
						const { before, kept, after } = chances[i];
						return (
							<li
								key={word}
								className="grid grid-cols-[4.5rem_1fr_5rem] items-center gap-x-3 gap-y-1 border-rule border-b py-2 last:border-b-0"
							>
								<span
									className={cx(
										"font-semibold",
										!kept && "text-red line-through decoration-2",
									)}
								>
									{word}
								</span>
								<span aria-hidden="true" className="block h-5 bg-rule/50">
									<span
										className={cx(
											"block h-full origin-left transition-transform duration-300 ease-pen motion-reduce:transition-none",
											kept ? "bg-pen" : "bg-red/40",
										)}
										style={{ transform: `scaleX(${kept ? after : before})` }}
									/>
								</span>
								<span
									className={cx(
										"text-right font-mono text-sm tabular-nums",
										!kept && "text-red",
									)}
								>
									{kept ? percent(after) : "removed"}
								</span>
								<span className="col-span-3 flex min-h-6 flex-wrap items-center gap-x-3 text-ink-soft text-sm">
									<span>score {score.toFixed(1)}</span>
									{tally[i] > 0 && (
										<>
											<TallyMarks count={tally[i]} />
											<span>picked {tally[i]}</span>
										</>
									)}
								</span>
							</li>
						);
					})}
				</ul>

				<div className="flex flex-wrap gap-3">
					<Button onClick={pickOne}>Pick a word</Button>
					<Button tone="outline" onClick={pickRound}>
						Pick {ROUND}
					</Button>
				</div>
				<p aria-live="polite">{describePicks(tally, picked?.word ?? null)}</p>
			</section>

			<Conclusion>
				<Meaning temperature={temperature} chances={chances} />
				<p className="text-ink-soft text-sm">
					The scores are made up for teaching. The maths is real: softmax turns
					scores into chances, then top-p removes words.
				</p>
			</Conclusion>
		</LabFrame>
	);
}
