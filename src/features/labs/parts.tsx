import { type ReactNode, useId } from "react";
import { cx } from "#/lib/cx";

/** Outer frame of every lab. Labs react to this width (@md, @3xl), not to the screen width. */
export function LabFrame({ children }: { children: ReactNode }) {
	return (
		<div className="@container">
			<div className="flex flex-col gap-8">{children}</div>
		</div>
	);
}

export function Conclusion({ children }: { children: ReactNode }) {
	return (
		<section className="border-rule border-t-2 pt-5">
			<h2 className="font-bold text-xl">What this shows</h2>
			<div className="mt-2 flex max-w-[65ch] flex-col gap-2">{children}</div>
		</section>
	);
}

/** Style for a button that is one choice in a group. Pair it with aria-pressed. */
export function choiceClass(selected: boolean, className?: string) {
	return cx(
		"min-h-11 rounded-lg border-2 px-4 py-2 text-left leading-snug transition-colors duration-150",
		selected
			? "border-pen bg-pen text-on-pen"
			: "border-track bg-sheet text-ink hover:border-ink",
		className,
	);
}

type SwitchProps = {
	label: string;
	hint?: string;
	checked: boolean;
	onChange: (checked: boolean) => void;
};

export function Switch({ label, hint, checked, onChange }: SwitchProps) {
	const id = useId();
	return (
		<div>
			<button
				type="button"
				role="switch"
				aria-checked={checked}
				aria-describedby={hint ? `${id}-hint` : undefined}
				onClick={() => onChange(!checked)}
				className="flex min-h-11 items-center gap-3 text-left"
			>
				<span
					aria-hidden="true"
					className={cx(
						"flex h-7 w-12 shrink-0 items-center rounded-full border-2 px-0.5 transition-colors duration-150",
						checked ? "border-pen bg-pen" : "border-track bg-sheet",
					)}
				>
					<span
						className={cx(
							"size-5 rounded-full transition-transform duration-200 ease-pen motion-reduce:transition-none",
							checked ? "translate-x-5 bg-on-pen" : "bg-track",
						)}
					/>
				</span>
				<span className="font-semibold leading-snug">{label}</span>
				<span aria-hidden="true" className="font-mono text-ink-soft text-sm">
					{checked ? "on" : "off"}
				</span>
			</button>
			{hint && (
				<p id={`${id}-hint`} className="text-ink-soft text-sm">
					{hint}
				</p>
			)}
		</div>
	);
}
