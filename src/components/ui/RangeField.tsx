import { type CSSProperties, useId } from "react";

type Props = {
	label: string;
	value: number;
	min: number;
	max: number;
	step?: number;
	onChange: (value: number) => void;
	/** Shown next to the label and read by screen readers, e.g. "4 chunks". */
	valueText?: string;
	hint?: string;
};

/** Native range input with the site's pen-blue track. */
export function RangeField({
	label,
	value,
	min,
	max,
	step = 1,
	onChange,
	valueText,
	hint,
}: Props) {
	const id = useId();
	const text = valueText ?? String(value);
	const fill = `${((value - min) / (max - min)) * 100}%`;
	return (
		<div>
			<div className="flex items-baseline justify-between gap-4">
				<label htmlFor={id} className="font-semibold">
					{label}
				</label>
				<output htmlFor={id} className="font-mono text-sm tabular-nums">
					{text}
				</output>
			</div>
			<input
				id={id}
				type="range"
				className="range"
				style={{ "--fill": fill } as CSSProperties}
				min={min}
				max={max}
				step={step}
				value={value}
				aria-valuetext={text}
				aria-describedby={hint ? `${id}-hint` : undefined}
				onChange={(event) => onChange(event.currentTarget.valueAsNumber)}
			/>
			{hint && (
				<p id={`${id}-hint`} className="text-ink-soft text-sm">
					{hint}
				</p>
			)}
		</div>
	);
}
