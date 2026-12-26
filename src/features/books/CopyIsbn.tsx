import { Check, Copy } from "lucide-react";
import { useState } from "react";

/** The ISBN finds the right edition in every shop, so make it easy to copy. */
export function CopyIsbn({ isbn }: { isbn: string }) {
	const [copied, setCopied] = useState(false);

	async function copy() {
		try {
			await navigator.clipboard.writeText(isbn);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000);
		} catch {
			// Clipboard can be blocked. The number is on the page and can be selected.
		}
	}

	return (
		<span className="mt-1 flex flex-wrap items-center gap-x-3">
			<span>
				ISBN <span className="font-mono">{isbn}</span>
			</span>
			<button
				type="button"
				onClick={copy}
				className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-pen underline underline-offset-4 hover:text-ink"
			>
				{copied ? (
					<Check aria-hidden size={16} />
				) : (
					<Copy aria-hidden size={16} />
				)}
				<span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
				<span className="sr-only">ISBN</span>
			</button>
		</span>
	);
}
