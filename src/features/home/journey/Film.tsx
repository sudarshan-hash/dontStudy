import { memo } from "react";
import { cx } from "#/lib/cx";
import { FoundPiece, Note, OtherPiece, Paper, Question, Robot } from "./art";
import {
	chipAt,
	found,
	guesses,
	moveTo,
	others,
	poses,
	tokens,
} from "./scenes";

/** Bars start here and get this long for each percent. */
const BAR = { x: 104, perShare: 3 };
const rowY = (index: number) => 292 + index * 45;

/**
 * One drawing for the whole story. Without JavaScript it shows scene 1.
 * Things that belong to one scene only are in a group with data-scene. The rest travels.
 */
export const Film = memo(function Film({ className }: { className?: string }) {
	return (
		<svg
			viewBox="0 0 480 480"
			className={cx("select-none", className)}
			aria-hidden="true"
		>
			{/* Scene 1: the chat and the Enter key. The cut pieces are drawn last, on top. */}
			<g data-scene="1" className="f-chat">
				<ChatWindow bottom={172} />
				<g className="f-key">
					<rect
						x={34}
						y={86}
						width={92}
						height={50}
						rx={9}
						className="fill-paper stroke-ink"
						strokeWidth={3}
					/>
					<text x={49} y={118} fontSize={22} className="fill-ink font-bold">
						Enter
					</text>
				</g>
				<Note
					x={240}
					y={220}
					textAnchor="middle"
					fontSize={28}
					className="fill-pen"
				>
					cut into 12 tokens
				</Note>
			</g>

			{/* Scene 2: the notes around the map. */}
			<g data-scene="2" className="f-map opacity-0">
				<g className="stroke-pen" strokeWidth={5} strokeLinecap="round">
					<path className="f-line" d="M178 210L132 160" />
					<path className="f-line" d="M302 210L350 156" />
					<path className="f-line" d="M240 262V326" />
				</g>
				<g fontSize={17} className="fill-ink-soft font-mono">
					<text x={354} y={230}>
						-0.04 -0.01
					</text>
					<text x={354} y={252}>
						-0.02 0.03…
					</text>
				</g>
				<Note x={360} y={340} className="fill-pen">
					the 3
				</Note>
				<Note x={360} y={368} className="fill-pen">
					closest
				</Note>
				<Note x={14} y={376} className="fill-ink-soft">
					other
				</Note>
				<Note x={14} y={404} className="fill-ink-soft">
					topics
				</Note>
			</g>
			{others.map((title, index) => (
				<OtherPiece
					key={title}
					title={title}
					className="f-other opacity-0"
					transform={moveTo(poses.others[index][0])}
				/>
			))}

			{/* Scene 3: the page, and the pile that stays outside. */}
			<g data-scene="3" className="f-outside opacity-0">
				<path
					className="f-cross stroke-red"
					d="M366 330L462 420M462 326L368 424"
					fill="none"
					strokeWidth={6}
					strokeLinecap="round"
				/>
				<Note x={416} y={456} textAnchor="middle" className="fill-red">
					not seen
				</Note>
			</g>
			<g className="f-page opacity-0" transform={moveTo(poses.page.full)}>
				<Paper
					w={334}
					h={458}
					fold={26}
					strokeWidth={3.5}
					className="fill-paper stroke-ink"
				/>
				<text x={20} y={36} fontSize={26} className="fill-ink font-bold">
					Context window
				</text>
				<path
					d="M242 122Q254 122 254 136V214Q254 228 264 228Q254 228 254 242V324Q254 338 242 338"
					fill="none"
					strokeWidth={3}
					className="stroke-pen"
				/>
				<Note x={270} y={226} fontSize={22} className="fill-pen">
					found
				</Note>
				<Note x={270} y={250} fontSize={22} className="fill-pen">
					notes
				</Note>
			</g>
			<g className="f-rules opacity-0" transform={moveTo(poses.rules.full)}>
				<rect
					width={292}
					height={62}
					rx={4}
					className="fill-sheet stroke-ink"
					strokeWidth={2.5}
				/>
				<text x={14} y={27} fontSize={22} className="fill-ink font-bold">
					Your rules
				</text>
				<text x={14} y={51} fontSize={20.5} className="fill-ink">
					Answer only from these notes.
				</text>
			</g>

			{/* Scene 4: the sentence so far and the chances of the next token. */}
			<g data-scene="4" className="f-next opacity-0">
				<g
					className="stroke-pen"
					strokeWidth={5}
					strokeLinecap="round"
					strokeLinejoin="round"
					fill="none"
				>
					<path className="f-reads" d="M152 92H192M181 81L192 92L181 103" />
				</g>
				<Note x={342} y={78} className="fill-pen">
					one token
				</Note>
				<Note x={342} y={106} className="fill-pen">
					at a time
				</Note>
				<g transform="translate(14 204)">
					<Paper w={452} h={72} className="fill-paper stroke-ink" fold={18} />
				</g>
				<text x={28} y={253} fontSize={40} className="fill-ink font-bold">
					You have
				</text>
				<rect
					x={194}
					y={213}
					width={78}
					height={54}
					rx={6}
					fill="none"
					strokeWidth={3}
					strokeDasharray="7 6"
					className="stroke-track"
				/>
				{guesses.map((guess, index) => (
					<g key={guess.word} className="f-guess">
						<text
							x={28}
							y={rowY(index) + 27}
							fontSize={27}
							className="fill-ink font-bold"
						>
							{guess.word}
						</text>
						<rect
							className={cx("f-bar", index === 0 ? "fill-pen" : "fill-track")}
							x={BAR.x}
							y={rowY(index)}
							width={guess.share * BAR.perShare}
							height={36}
							rx={5}
						/>
						<text
							x={BAR.x + 12 + guess.share * BAR.perShare}
							y={rowY(index) + 27}
							fontSize={25}
							className="fill-ink-soft font-semibold"
						>
							{guess.share}%
						</text>
					</g>
				))}
				<Note x={462} y={452} textAnchor="end" className="fill-ink-soft">
					example chances
				</Note>
			</g>

			{/* Scene 5: the answer in the same chat. */}
			<g data-scene="5" className="f-reply opacity-0">
				<ChatWindow bottom={326} />
				<path
					d="M104 166H440Q452 166 452 178V298Q452 310 440 310H104Q92 310 92 298V230L80 220L92 210V178Q92 166 104 166Z"
					className="fill-paper stroke-ink"
					strokeWidth={3}
				/>
				<g fontSize={30} className="fill-ink font-bold">
					<text x={106} y={206}>
						You have
					</text>
					<text x={302} y={206}>
						days to
					</text>
					<text x={106} y={244}>
						return a sale item.
					</text>
				</g>
				<rect
					className="f-mark fill-hi"
					x={102}
					y={263}
					width={256}
					height={33}
					rx={4}
				/>
				<text x={110} y={287} fontSize={22} className="fill-ink font-semibold">
					Source: refund-policy.md
				</text>
				<text
					x={110}
					y={287}
					fontSize={22}
					className="f-marked fill-on-hi font-semibold"
				>
					Source: refund-policy.md
				</text>
				<path
					className="f-proof stroke-pen"
					d="M232 298Q226 336 262 372"
					fill="none"
					strokeWidth={5}
					strokeLinecap="round"
				/>
				<path
					className="f-tick stroke-tick"
					d="M48 412L80 446L140 362"
					fill="none"
					strokeWidth={14}
					strokeLinecap="round"
					strokeLinejoin="round"
				/>
			</g>

			<Robot className="f-robot opacity-0" transform={moveTo(poses.robot[0])} />
			{found.map((piece, index) => (
				<FoundPiece
					key={piece.title}
					{...piece}
					className="f-found opacity-0"
					transform={moveTo(poses.found[index][1])}
				/>
			))}
			<Question className="f-question" transform={moveTo(poses.question[0])} />
			{tokens.map(([word, id], index) => (
				<g
					key={word}
					className="f-chip fill-on-pen"
					transform={moveTo(chipAt(index))}
				>
					<rect width={102} height={66} rx={9} className="fill-pen" />
					<text
						x={51}
						y={33}
						fontSize={27}
						textAnchor="middle"
						className="font-bold"
					>
						{word}
					</text>
					<text
						x={51}
						y={55}
						fontSize={17}
						textAnchor="middle"
						className="font-mono"
					>
						{id}
					</text>
				</g>
			))}
			<g className="f-slip opacity-0" transform={moveTo(poses.slip[1])}>
				<rect
					width={78}
					height={54}
					rx={6}
					className="fill-hi stroke-on-hi"
					strokeWidth={3}
				/>
				<text
					x={39}
					y={41}
					fontSize={40}
					textAnchor="middle"
					className="fill-on-hi font-bold"
				>
					14
				</text>
			</g>
		</svg>
	);
});

function ChatWindow({ bottom }: { bottom: number }) {
	return (
		<g className="stroke-ink" strokeWidth={3}>
			<rect
				x={14}
				y={10}
				width={452}
				height={bottom - 10}
				rx={14}
				className="fill-sheet"
			/>
			<path d="M14 52H466" />
			<text
				x={32}
				y={40}
				fontSize={24}
				stroke="none"
				className="fill-ink font-bold"
			>
				Shop chat
			</text>
		</g>
	);
}
