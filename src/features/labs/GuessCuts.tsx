import { useRef, useState } from "react";
import { burst } from "#/components/play/burst";
import { Button } from "#/components/ui/Button";
import { cx } from "#/lib/cx";

const guessWords = [
	{ word: "chatbots", note: "Two common words, so two tokens." },
	{
		word: "biryani",
		note: "The tokenizer saw this word less often, so it has more and stranger pieces.",
	},
	{ word: "embeddings", note: "A cut does not have to follow the grammar." },
	{
		word: "strawberry",
		note: "The model never sees single letters. That is why counting the letter r here is hard for it.",
	},
	{
		word: "unbelievable",
		note: "A cut can look wrong to you. It is only what saved the most space.",
	},
];

/** A cut at index 4 means: between letter 4 and letter 5. */
function realCuts(pieces: string[]) {
	let at = 0;
	return pieces.slice(0, -1).map((piece) => {
		at += piece.length;
		return at;
	});
}

export function GuessCuts({ split }: { split: (word: string) => string[] }) {
	const [at, setAt] = useState(0);
	const [cuts, setCuts] = useState<number[]>([]);
	const [checked, setChecked] = useState(false);
	const row = useRef<HTMLDivElement>(null);
	const { word, note } = guessWords[at];
	const pieces = split(word);
	const real = realCuts(pieces);
	const perfect =
		real.length === cuts.length && real.every((cut) => cuts.includes(cut));

	function check() {
		setChecked(true);
		if (perfect) burst(row.current);
	}

	return (
		<section
			aria-labelledby="guess-title"
			className="border-ink border-t-2 pt-6"
		>
			<h2 id="guess-title" className="font-bold text-2xl">
				Can you cut like a tokenizer?
			</h2>
			<p className="mt-1 max-w-[60ch] text-lg">
				Click between two letters to cut the word. Then see where the real cuts
				are.
			</p>
			<div ref={row} className="mt-6 flex max-w-xl py-2">
				{[...word].map((letter, index) => {
					const cut = cuts.includes(index);
					const isReal = real.includes(index);
					const show = checked ? isReal || cut : cut;
					return (
						<span
							// biome-ignore lint/suspicious/noArrayIndexKey: letters repeat and never move
							key={`${word}-${index}`}
							className={cx(
								"relative flex min-w-0 max-w-12 flex-1 justify-center font-extrabold text-[clamp(1.7rem,9cqw,3.4rem)] leading-tight transition-[margin] duration-200 ease-pen motion-reduce:transition-none",
								show && "ml-2 @md:ml-4",
							)}
						>
							{index > 0 && (
								<button
									type="button"
									disabled={checked}
									aria-pressed={cut}
									aria-label={`Cut between ${word.slice(0, index)} and ${word.slice(index)}`}
									onClick={() =>
										setCuts((current) =>
											cut
												? current.filter((item) => item !== index)
												: [...current, index],
										)
									}
									className={cx(
										"group absolute -inset-y-1.5 -left-1 z-10 w-full -translate-x-1/2 disabled:cursor-default",
										show && "@md:-left-2",
									)}
								>
									<span
										className={cx(
											"mx-auto block h-full w-1 rounded-full",
											!show && "group-enabled:group-hover:bg-track",
											show && !checked && "bg-pen",
											show && checked && isReal && cut && "bg-tick",
											show &&
												checked &&
												isReal &&
												!cut &&
												"border-tick border-l-4 border-dotted",
											show && checked && !isReal && "bg-red",
										)}
									/>
								</button>
							)}
							{letter}
						</span>
					);
				})}
			</div>
			<div className="mt-4 flex flex-wrap items-center gap-4">
				{checked ? (
					<Button
						onClick={() => {
							setAt((at + 1) % guessWords.length);
							setCuts([]);
							setChecked(false);
						}}
					>
						Next word
					</Button>
				) : (
					<Button onClick={check}>Show the real cuts</Button>
				)}
				<p aria-live="polite" className="text-lg">
					{checked && (
						<>
							<strong>
								{perfect
									? "Exactly right. "
									: `The model gets: ${pieces.join(" + ")}. `}
							</strong>
							{note}
						</>
					)}
				</p>
			</div>
		</section>
	);
}
