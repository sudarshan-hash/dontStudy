import type { ComponentProps } from "react";
import { cx } from "#/lib/cx";

export type ButtonTone = "solid" | "marker" | "outline" | "quiet";

export function buttonClass(tone: ButtonTone = "solid", className?: string) {
	return cx(
		"inline-flex min-h-11 items-center justify-center gap-2 rounded-lg py-2 font-semibold leading-tight transition-colors duration-150",
		"disabled:cursor-not-allowed disabled:opacity-50",
		tone === "solid" && "bg-pen px-5 text-on-pen hover:bg-ink hover:text-paper",
		tone === "marker" &&
			"bg-hi px-5 text-on-hi hover:bg-on-hi hover:text-hi focus-visible:outline-hi",
		tone === "outline" &&
			"border-2 border-ink px-5 text-ink hover:bg-ink hover:text-paper",
		tone === "quiet" &&
			"text-pen underline decoration-2 underline-offset-4 hover:text-ink",
		className,
	);
}

export function Button({
	tone,
	className,
	type = "button",
	...props
}: ComponentProps<"button"> & { tone?: ButtonTone }) {
	return (
		<button type={type} className={buttonClass(tone, className)} {...props} />
	);
}
