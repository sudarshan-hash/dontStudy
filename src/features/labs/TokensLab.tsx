import {
	useDeferredValue,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from "react";
import { cx } from "#/lib/cx";
import { gsap, motionDuration, useGSAP } from "#/lib/gsap";
import { GuessCuts } from "./GuessCuts";
import { cleanText, countCharacters, toPieces } from "./logic/tokens";
import { Conclusion, choiceClass, LabFrame, Switch } from "./parts";

type Encoding = typeof import("gpt-tokenizer/encoding/o200k_base");
type Tokenizer = Pick<Encoding, "encode" | "decode">;

const presets = [
	{
		id: "english",
		label: "English",
		lang: "en",
		text: "I want to return my order because the shoes are too small.",
	},
	{
		id: "hinglish",
		label: "Hinglish",
		lang: "hi-Latn",
		text: "Mujhe apna order wapas karna hai kyunki joote bahut chhote hain.",
	},
	{
		id: "hindi",
		label: "Hindi",
		lang: "hi",
		text: "मुझे अपना ऑर्डर वापस करना है क्योंकि जूते बहुत छोटे हैं।",
	},
	{
		id: "python",
		label: "Python",
		lang: "en",
		text: "def total(prices): return sum(p * 1.18 for p in prices)",
	},
];

const chipColours = ["bg-pen/15", "bg-hi/35", "bg-tick/20", "bg-red/15"];

/** Special tokens such as <|endoftext|> are treated as plain text, so typing one is safe. */
function toIds(tokenizer: Tokenizer, text: string) {
	return tokenizer.encode(cleanText(text), { disallowedSpecial: new Set() });
}

function showSpaces(text: string) {
	return text.replaceAll(" ", "·").replaceAll("\n", "↵").replaceAll("\t", "→");
}

export default function TokensLab() {
	// `run` goes up on each example click, so only those clicks replay the animation.
	const [draft, setDraft] = useState({ text: presets[0].text, run: 0 });
	const [tokenizer, setTokenizer] = useState<Tokenizer | null>(null);
	const [failed, setFailed] = useState(false);
	const [showIds, setShowIds] = useState(false);
	const chipsRef = useRef<HTMLOListElement>(null);
	const textId = useId();

	useEffect(() => {
		let active = true;
		import("gpt-tokenizer/encoding/o200k_base").then(
			({ encode, decode }) => active && setTokenizer({ encode, decode }),
			() => active && setFailed(true),
		);
		return () => {
			active = false;
		};
	}, []);

	const { text: currentText, run } = useDeferredValue(draft);
	const ids = useMemo(
		() => (tokenizer ? toIds(tokenizer, currentText) : []),
		[tokenizer, currentText],
	);
	const pieces = useMemo(
		() =>
			tokenizer ? toPieces(cleanText(currentText), ids, tokenizer.decode) : [],
		[tokenizer, currentText, ids],
	);
	const presetCounts = useMemo(
		() =>
			new Map(
				tokenizer
					? presets.map((preset) => [
							preset.id,
							toIds(tokenizer, preset.text).length,
						])
					: [],
			),
		[tokenizer],
	);

	useGSAP(
		() => {
			const chips = chipsRef.current?.children;
			if (!chips?.length || motionDuration(1) === 0) return;
			gsap.from(chips, {
				y: 10,
				opacity: 0,
				duration: 0.35,
				stagger: { amount: 0.4 },
				clearProps: "transform,opacity",
			});
		},
		{
			scope: chipsRef,
			dependencies: [tokenizer, run],
			revertOnUpdate: true,
		},
	);

	const characters = countCharacters(currentText);
	const perToken = ids.length > 0 ? characters / ids.length : 0;
	const lang = presets.find((preset) => preset.text === currentText)?.lang;
	const hasCutLetter = pieces.some((piece) => piece.ids.length > 1);

	return (
		<LabFrame>
			<div className="flex flex-col gap-5">
				<fieldset>
					<legend className="mb-2 font-semibold">Start with an example</legend>
					<div className="grid @md:grid-cols-4 grid-cols-2 gap-2">
						{presets.map((preset) => (
							<button
								key={preset.id}
								type="button"
								aria-pressed={draft.text === preset.text}
								className={choiceClass(draft.text === preset.text)}
								onClick={() =>
									setDraft(({ run: last }) => ({
										text: preset.text,
										run: last + 1,
									}))
								}
							>
								<span className="block font-semibold">{preset.label}</span>
								<span className="block text-sm">
									{tokenizer
										? `${presetCounts.get(preset.id)} tokens`
										: failed
											? "not counted"
											: "counting"}
								</span>
							</button>
						))}
					</div>
				</fieldset>
				<div>
					<label htmlFor={textId} className="mb-2 block font-semibold">
						Or write your own text
					</label>
					<textarea
						id={textId}
						lang={lang}
						rows={3}
						maxLength={600}
						spellCheck={false}
						value={draft.text}
						onChange={(event) =>
							setDraft({ ...draft, text: event.currentTarget.value })
						}
						className="block w-full resize-y rounded-lg border-2 border-track bg-sheet px-4 py-3 text-ink"
					/>
				</div>
			</div>

			<section
				className="rounded-xl border border-rule bg-sheet @md:p-6 p-4"
				aria-label="Tokens"
			>
				{failed && (
					<p role="alert" className="font-semibold text-red">
						The tokenizer did not load. Check your internet and reload the page.
					</p>
				)}
				{!failed && !tokenizer && (
					<output className="block">
						Loading the tokenizer. It is a big file, so this can take a few
						seconds.
					</output>
				)}
				{tokenizer && (
					<div className="flex flex-col gap-4">
						<p aria-live="polite" className="text-lg">
							<strong className="text-3xl tabular-nums">{ids.length}</strong>{" "}
							{ids.length === 1 ? "token" : "tokens"} for {characters}{" "}
							characters.{" "}
							{ids.length > 0 && (
								<>
									That is <strong>{perToken.toFixed(1)}</strong> characters per
									token.
								</>
							)}
						</p>
						{pieces.length === 0 ? (
							<p className="text-ink-soft">
								Write something above to see its tokens.
							</p>
						) : (
							<ol
								ref={chipsRef}
								lang={lang}
								className="flex flex-wrap gap-x-1 gap-y-2"
							>
								{pieces.map((piece, index) => (
									<li
										key={piece.start}
										className={cx(
											"max-w-full rounded px-1.5 py-1 text-ink",
											chipColours[index % chipColours.length],
										)}
									>
										<span aria-hidden="true" className="break-all">
											{showSpaces(piece.text)}
										</span>
										<span className="sr-only">
											{piece.text.trim() || "space"}
										</span>
										{piece.ids.length > 1 && !showIds && (
											<span className="ml-1.5 font-mono text-xs">
												{piece.ids.length} tokens
											</span>
										)}
										{showIds && (
											<span className="block break-words font-mono text-xs">
												{piece.ids.join(" ")}
											</span>
										)}
									</li>
								))}
							</ol>
						)}
						<p className="text-ink-soft text-sm">
							Each box is one token. A dot (·) is a space.
							{hasCutLetter &&
								" A box with 2 or more tokens holds a letter that was cut into parts, so we show the parts together."}
						</p>
						<Switch
							label="Show the numbers the model gets"
							checked={showIds}
							onChange={setShowIds}
						/>
					</div>
				)}
			</section>

			{tokenizer && (
				<GuessCuts
					split={(word) =>
						tokenizer.encode(word).map((id) => tokenizer.decode([id]))
					}
				/>
			)}

			<Conclusion>
				<p>
					The model does not see letters or words. It gets a list of numbers,
					one for each token.
					{tokenizer &&
						` The same sentence needs ${presetCounts.get("english")} tokens in English, ${presetCounts.get("hinglish")} in Hinglish and ${presetCounts.get("hindi")} in Hindi.`}
				</p>
				<p>
					You pay for each token, and the model can read only a limited number
					of them. So count tokens, not words.
				</p>
				<p className="text-ink-soft text-sm">
					This is OpenAI's o200k tokenizer. Other models cut text in a different
					way, so their counts are different.
				</p>
			</Conclusion>
		</LabFrame>
	);
}
