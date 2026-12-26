import { Link } from "@tanstack/react-router";
import type { Source } from "#/content/types";

export function SourceList({ sources }: { sources: Source[] }) {
	if (sources.length === 0) return null;
	return (
		<p className="text-ink-soft">
			Based on{" "}
			{sources.map((source, index) => (
				<span key={source.label}>
					{index > 0 && "; "}
					{source.href ? (
						<a
							href={source.href}
							className="underline underline-offset-4 hover:text-ink"
						>
							{source.label}
						</a>
					) : source.chapter ? (
						<Link
							to="/books"
							hash="ai-engineering"
							className="underline underline-offset-4 hover:text-ink"
						>
							{source.label}
						</Link>
					) : (
						source.label
					)}
				</span>
			))}
		</p>
	);
}
