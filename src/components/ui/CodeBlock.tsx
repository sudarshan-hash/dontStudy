import { Check, Copy } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { CodeSample } from "#/content/types";
import { type CodePart, highlight } from "#/lib/highlight";

const tone: Record<NonNullable<CodePart["kind"]>, string> = {
	comment: "text-[#a3aedd]",
	string: "text-[#ffe15a]",
	keyword: "text-[#9db0ff]",
	number: "text-[#ff9aa8]",
};

export function CodeBlock({
	title,
	lang,
	code,
	tested,
	note,
}: CodeSample & {
	/** Replaces the line about testing under the code. */
	note?: string;
}) {
	const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
	const parts = useMemo(() => {
		let offset = 0;
		return highlight(code, lang).map((part) => {
			const keyed = { ...part, offset };
			offset += part.text.length;
			return keyed;
		});
	}, [code, lang]);

	useEffect(() => {
		if (!copied) return;
		const timer = setTimeout(() => setCopied(null), 2000);
		return () => clearTimeout(timer);
	}, [copied]);

	async function copy() {
		try {
			await navigator.clipboard.writeText(code);
			setCopied("yes");
		} catch {
			setCopied("failed");
		}
	}

	return (
		<figure className="overflow-hidden rounded-xl bg-code text-on-code">
			<figcaption className="flex items-center justify-between gap-4 border-white/15 border-b py-1 pr-2 pl-5">
				<span className="font-mono text-sm">{title}</span>
				<button
					type="button"
					onClick={copy}
					className="inline-flex min-h-11 items-center gap-2 rounded-lg px-3 font-semibold text-sm hover:bg-white/10 focus-visible:outline-hi"
				>
					{copied === "yes" ? (
						<Check aria-hidden size={16} />
					) : (
						<Copy aria-hidden size={16} />
					)}
					<span aria-live="polite">
						{copied === "yes"
							? "Copied"
							: copied === "failed"
								? "Couldn't copy"
								: "Copy"}
					</span>
				</button>
			</figcaption>
			<pre
				// biome-ignore lint/a11y/noNoninteractiveTabindex: long code must be scrollable with the keyboard
				tabIndex={0}
				className="overflow-x-auto p-5 font-mono text-[0.82rem] leading-relaxed focus-visible:outline-hi focus-visible:-outline-offset-4"
			>
				<code>
					{parts.map((part) => (
						<span key={part.offset} className={part.kind && tone[part.kind]}>
							{part.text}
						</span>
					))}
				</code>
			</pre>
			<p className="border-white/15 border-t px-5 py-2 text-[#c3cbf2] text-sm">
				{note ??
					(tested
						? "Run on this laptop before it was added here."
						: "Not run here yet. Check it against the official docs if it fails.")}
			</p>
		</figure>
	);
}
