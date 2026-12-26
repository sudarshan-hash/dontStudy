/** The things that travel through the film. Each one is drawn from its own 0,0. */
import type { SVGProps } from "react";
import { cx } from "#/lib/cx";

type GroupProps = SVGProps<SVGGElement>;

/** A sheet of paper with a folded corner. */
export function Paper({
	w,
	h,
	fold = 14,
	className,
	strokeWidth = 2.5,
}: {
	w: number;
	h: number;
	fold?: number;
	className?: string;
	strokeWidth?: number;
}) {
	return (
		<g className={className} strokeWidth={strokeWidth} strokeLinejoin="round">
			<path d={`M0 0H${w - fold}L${w} ${fold}V${h}H0Z`} />
			<path d={`M${w - fold} 0V${fold}H${w}`} fill="none" />
		</g>
	);
}

/** The blue message. It is 300 by 84 and stays blue in every scene. */
export function Question(props: GroupProps) {
	return (
		<g {...props}>
			<path
				d="M12 0H288Q300 0 300 12V72Q300 84 288 84H12Q0 84 0 72V12Q0 0 12 0Z"
				className="fill-pen"
			/>
			<g fontSize={24} className="fill-on-pen font-semibold">
				<text x={20} y={36}>
					How many days do I have
				</text>
				<text x={20} y={66}>
					to return a sale item?
				</text>
			</g>
		</g>
	);
}

/** A piece of a document, 210 by 68. The yellow copy on top says "found". */
export function FoundPiece({
	title,
	text,
	...props
}: { title: string; text: string } & GroupProps) {
	const words = (soft: string) => (
		<>
			<text x={14} y={29} fontSize={23} className="font-bold">
				{title}
			</text>
			<text x={14} y={54} fontSize={21} className={soft}>
				{text}
			</text>
		</>
	);
	return (
		<g {...props}>
			<Paper w={210} h={68} className="fill-paper stroke-track" />
			<g className="fill-ink">{words("fill-ink-soft")}</g>
			<g className="f-yellow">
				<Paper w={210} h={68} className="fill-hi stroke-on-hi" />
				<g className="fill-on-hi">{words("")}</g>
			</g>
		</g>
	);
}

/** A piece about another topic, 134 by 50. */
export function OtherPiece({
	title,
	...props
}: { title: string } & GroupProps) {
	return (
		<g {...props}>
			<Paper w={134} h={50} className="fill-paper stroke-track" fold={11} />
			<text x={12} y={32} fontSize={20} className="fill-ink-soft font-semibold">
				{title}
			</text>
		</g>
	);
}

/** The model is a small robot, 104 by 128 with its name. */
export function Robot(props: GroupProps) {
	return (
		<g {...props}>
			<g className="stroke-ink" strokeWidth={4} strokeLinecap="round">
				<path d="M52 18V8" />
				<circle cx={52} cy={7} r={5} className="fill-hi" />
				<path d="M3 46V68M101 46V68" />
				<rect
					x={10}
					y={18}
					width={84}
					height={74}
					rx={16}
					className="fill-paper"
				/>
				<path d="M36 76Q52 86 68 76" fill="none" />
			</g>
			{[34, 70].map((x) => (
				<g key={x}>
					<circle
						cx={x}
						cy={50}
						r={12}
						className="fill-sheet stroke-ink"
						strokeWidth={3}
					/>
					<circle cx={x} cy={50} r={5.5} className="f-eye fill-pen" />
				</g>
			))}
			<text
				x={52}
				y={120}
				fontSize={25}
				textAnchor="middle"
				className="f-name fill-ink font-bold"
			>
				Model
			</text>
		</g>
	);
}

/** A handwritten note. */
export function Note({ className, ...props }: SVGProps<SVGTextElement>) {
	return (
		<text
			fontSize={24}
			className={cx("font-bold font-hand", className)}
			{...props}
		/>
	);
}
