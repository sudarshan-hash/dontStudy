import { type PointerEvent, useId, useRef } from "react";

type Props = {
	label: string;
	value: number;
	min: number;
	max: number;
	step: number;
	onChange: (value: number) => void;
	valueText: string;
	hint?: string;
};

const SWEEP = 270;
const ticks = Array.from({ length: 21 }, (_, i) => i / 20);

/** A dial to turn with the mouse or a finger. A hidden range input keeps the arrow keys and screen readers working. */
export function Knob({
	label,
	value,
	min,
	max,
	step,
	onChange,
	valueText,
	hint,
}: Props) {
	const id = useId();
	const input = useRef<HTMLInputElement>(null);
	const share = (value - min) / (max - min);

	function turn(event: PointerEvent<HTMLDivElement>) {
		const box = event.currentTarget.getBoundingClientRect();
		const x = event.clientX - box.left - box.width / 2;
		const y = event.clientY - box.top - box.height / 2;
		// 0 degrees is straight up. The gap at the bottom belongs to the nearest end.
		const angle = Math.atan2(x, -y) * (180 / Math.PI);
		const next = Math.min(1, Math.max(0, (angle + SWEEP / 2) / SWEEP));
		// Crossing the gap would jump from one end to the other.
		if (event.type === "pointermove" && Math.abs(next - share) > 0.6) return;
		const stepped = Math.round((min + next * (max - min)) / step) * step;
		onChange(Number(stepped.toFixed(4)));
	}

	return (
		<div className="flex items-center gap-6">
			<div
				className="relative size-40 shrink-0 cursor-grab touch-none select-none rounded-full has-focus-visible:outline-3 has-focus-visible:outline-pen has-focus-visible:outline-offset-4 active:cursor-grabbing"
				onPointerDown={(event) => {
					event.preventDefault();
					event.currentTarget.setPointerCapture(event.pointerId);
					input.current?.focus({ preventScroll: true });
					turn(event);
				}}
				onPointerMove={(event) =>
					event.currentTarget.hasPointerCapture(event.pointerId) && turn(event)
				}
			>
				<svg viewBox="0 0 160 160" className="size-full" aria-hidden="true">
					{ticks.map((tick) => (
						<line
							key={tick}
							x1="80"
							y1="5"
							x2="80"
							y2={(tick * 10) % 2.5 === 0 ? 19 : 14}
							transform={`rotate(${tick * SWEEP - SWEEP / 2} 80 80)`}
							strokeWidth="3"
							strokeLinecap="round"
							className={
								tick <= share + 0.001
									? tick > 0.6
										? "stroke-red"
										: "stroke-pen"
									: "stroke-track"
							}
						/>
					))}
					<circle
						cx="80"
						cy="80"
						r="52"
						className="fill-sheet stroke-ink"
						strokeWidth="4"
					/>
					<line
						x1="80"
						y1="34"
						x2="80"
						y2="50"
						strokeWidth="9"
						strokeLinecap="round"
						className="stroke-red"
						transform={`rotate(${share * SWEEP - SWEEP / 2} 80 80)`}
					/>
				</svg>
				<output
					htmlFor={id}
					className="pointer-events-none absolute inset-0 grid place-items-center font-extrabold text-3xl tabular-nums"
				>
					{valueText}
				</output>
				<input
					ref={input}
					id={id}
					type="range"
					className="pointer-events-none absolute inset-0 m-0 size-full opacity-0"
					min={min}
					max={max}
					step={step}
					value={value}
					aria-valuetext={valueText}
					aria-describedby={hint ? `${id}-hint` : undefined}
					onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
				/>
			</div>
			<div>
				<label htmlFor={id} className="font-bold text-xl">
					{label}
				</label>
				{hint && (
					<p id={`${id}-hint`} className="mt-1 text-ink-soft">
						{hint}
					</p>
				)}
			</div>
		</div>
	);
}
