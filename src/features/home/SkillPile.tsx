import { Link } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import type { ConceptSlug } from "#/content/types";
import { cx } from "#/lib/cx";
import { MOTION_OK } from "#/lib/gsap";

/** Yellow stickers are tools with a name, white ones are ideas. */
const stickers: { text: string; concept: ConceptSlug; tool?: true }[] = [
	{ text: "LangGraph", concept: "langgraph", tool: true },
	{ text: "RAG", concept: "rag" },
	{ text: "LangChain", concept: "langchain", tool: true },
	{ text: "Tool calling", concept: "tool-calling" },
	{ text: "MCP", concept: "mcp", tool: true },
	{ text: "AI agents", concept: "agent-loop" },
	{ text: "pgvector", concept: "vector-search", tool: true },
	{ text: "Evals", concept: "evals" },
	{ text: "LangSmith", concept: "observability", tool: true },
	{ text: "Context engineering", concept: "context-engineering" },
	{ text: "Azure OpenAI", concept: "cloud-models", tool: true },
	{ text: "Bedrock", concept: "cloud-models", tool: true },
	{ text: "Guardrails", concept: "guardrails" },
	{ text: "Langfuse", concept: "observability", tool: true },
	{ text: "Multi-agent", concept: "multi-agent" },
	{ text: "Ollama", concept: "local-models", tool: true },
	{ text: "Reranking", concept: "hybrid-search" },
	{ text: "Docker", concept: "deploy", tool: true },
	{ text: "Prompt caching", concept: "prompt-caching" },
	{ text: "CrewAI", concept: "agent-frameworks", tool: true },
	{ text: "Agent harness", concept: "agent-harness" },
];

/** Must match the xl: classes below. */
const CAN_FALL = `${MOTION_OK} and (min-width: 1280px) and (hover: hover) and (pointer: fine)`;

/** Links to lessons. On a wide screen with a mouse they fall into a pile and can be thrown. */
export function SkillPile({ fall }: { fall: boolean }) {
	const area = useRef<HTMLUListElement>(null);

	useEffect(() => {
		const element = area.current;
		if (!fall || !element) return;
		const media = window.matchMedia(CAN_FALL);
		let stop: (() => void) | undefined;
		let current = 0;
		async function start() {
			const mine = ++current;
			stop?.();
			stop = undefined;
			if (!media.matches || !element) return;
			const { startPile } = await import("./pile");
			if (mine === current) stop = startPile(element);
		}
		let width = 0;
		let timer: ReturnType<typeof setTimeout>;
		const watch = new ResizeObserver(() => {
			if (element.clientWidth === width) return;
			const first = width === 0;
			width = element.clientWidth;
			clearTimeout(timer);
			timer = setTimeout(start, first ? 0 : 250);
		});
		watch.observe(element);
		media.addEventListener("change", start);
		return () => {
			current++;
			clearTimeout(timer);
			watch.disconnect();
			media.removeEventListener("change", start);
			stop?.();
		};
	}, [fall]);

	return (
		<ul
			ref={area}
			data-intro
			aria-label="Skills from job posts, each with a lesson"
			className="relative mt-12 flex flex-wrap content-start gap-2 xl:absolute xl:top-[calc(2.5rem+var(--title))] xl:right-8 xl:bottom-0 xl:left-[max(44rem,calc(8rem+var(--title)*3.5))] xl:mt-0"
		>
			{stickers.map((sticker) => (
				<li key={sticker.text} className="hero-sticker">
					<Link
						data-sticker
						to="/concepts/$slug"
						params={{ slug: sticker.concept }}
						draggable={false}
						className={cx(
							"flex min-h-11 select-none items-center rounded-lg border-2 px-3.5 font-bold text-lg xl:cursor-grab xl:text-xl xl:active:cursor-grabbing",
							sticker.tool
								? "border-on-hi bg-hi text-on-hi"
								: "border-ink bg-sheet hover:bg-paper",
						)}
					>
						{sticker.text}
					</Link>
				</li>
			))}
		</ul>
	);
}
