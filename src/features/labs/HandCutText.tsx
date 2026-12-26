import { Scissors } from "lucide-react";
import { type MouseEvent, useState } from "react";
import { Button } from "#/components/ui/Button";
import { RangeField } from "#/components/ui/RangeField";
import { cx } from "#/lib/cx";
import type { WordRange } from "./logic/chunking";

type Props = {
	words: string[];
	answer: WordRange;
	/** Each cut is the index of the first word of a new chunk. */
	cuts: number[];
	onToggle: (cut: number) => void;
};

/** The text as single words. A click cuts at the nearest gap between two words. */
export function HandCutText({ words, answer, cuts, onToggle }: Props) {
	const [scissors, setScissors] = useState(18);

	function gapAt(event: MouseEvent) {
		const word = (event.target as Element).closest<HTMLElement>("[data-word]");
		if (!word) return null;
		const box = word.getBoundingClientRect();
		const index = Number(word.dataset.word);
		const gap = event.clientX > box.left + box.width / 2 ? index + 1 : index;
		return gap > 0 && gap < words.length ? gap : null;
	}

	let chunk = 0;
	return (
		<>
			{/* biome-ignore lint/a11y/useKeyWithClickEvents: the slider and button below do the same from the keyboard */}
			<p
				className="max-w-[65ch] cursor-crosshair select-none leading-[2.3]"
				onMouseMove={(event) => {
					const gap = gapAt(event);
					if (gap !== null) setScissors(gap);
				}}
				onClick={(event) => {
					const gap = gapAt(event);
					if (gap === null) return;
					setScissors(gap);
					onToggle(gap);
				}}
			>
				{words.map((word, index) => {
					const cut = cuts.includes(index);
					if (cut) chunk += 1;
					const isAnswer = answer.start <= index && index < answer.end;
					return (
						// biome-ignore lint/suspicious/noArrayIndexKey: the text never changes
						<span key={index} data-word={index}>
							{cut && (
								<span className="mx-1 inline-flex items-center gap-1 rounded-sm bg-ink px-1.5 align-middle font-mono text-paper text-xs leading-5">
									<Scissors aria-hidden size={13} />
									<span className="sr-only">Chunk </span>
									{chunk + 1}
								</span>
							)}
							<span
								className={cx(
									"border-l-3 py-1 pr-1 pl-0.5",
									index === scissors && !cut
										? "border-red"
										: "border-transparent",
									isAnswer
										? "bg-hi font-semibold text-on-hi"
										: chunk % 2 === 0
											? "bg-pen/15"
											: "bg-tick/20",
								)}
							>
								{word}
							</span>{" "}
						</span>
					);
				})}
			</p>
			<div className="mt-5 flex max-w-xl flex-wrap items-end gap-x-6 gap-y-3">
				<div className="min-w-56 flex-1">
					<RangeField
						label="Scissors"
						value={scissors}
						min={1}
						max={words.length - 1}
						valueText={`before "${words[scissors]}"`}
						onChange={setScissors}
					/>
				</div>
				<Button tone="outline" onClick={() => onToggle(scissors)}>
					{cuts.includes(scissors) ? "Remove this cut" : "Cut here"}
				</Button>
			</div>
		</>
	);
}
