export type Week = 1 | 2 | 3 | 4 | 5 | 6;

/** Every lesson, in the order in which the plan teaches them. */
export const conceptSlugs = [
	"tokens",
	"temperature",
	"local-models",
	"context-window",
	"context-engineering",
	"prompting",
	"structured-output",
	"cost-latency",
	"embeddings",
	"vector-search",
	"documents",
	"chunking",
	"rag",
	"hallucination",
	"evals",
	"hybrid-search",
	"query-rewriting",
	"rag-evaluation",
	"text-to-sql",
	"model-choice",
	"finetuning",
	"tool-calling",
	"agent-loop",
	"workflows-vs-agents",
	"mcp",
	"guardrails",
	"langchain",
	"agent-frameworks",
	"langgraph",
	"memory",
	"agent-harness",
	"multi-agent",
	"observability",
	"cloud-models",
	"prompt-caching",
	"coding-agents",
	"deploy",
] as const;
export type ConceptSlug = (typeof conceptSlugs)[number];

/** Games first, then the labs. Both live under /labs. */
export const labSlugs = [
	"pack-context",
	"rag-machine",
	"be-the-model",
	"mix-search",
	"spot-attack",
	"pick-fix",
	"judge",
	"draw-graph",
	"interview-deck",
	"tokens",
	"temperature",
	"context-window",
	"chunking",
	"retrieval",
	"agent-loop",
] as const;
export type LabSlug = (typeof labSlugs)[number];

/** Where a claim comes from. `chapter` means a chapter of AI Engineering by Chip Huyen. */
export type Source = { label: string; chapter?: number; href?: string };

export type CodeSample = {
	title: string;
	lang: "python" | "sql" | "bash" | "json";
	code: string;
	/** True only if this exact code was run successfully. */
	tested: boolean;
};

export type Concept = {
	slug: ConceptSlug;
	title: string;
	/** One plain sentence, under 120 characters. */
	short: string;
	/** An everyday comparison, 1-2 sentences. */
	analogy: string;
	/** 2-3 short paragraphs. */
	body: string[];
	/** 3-5 points worth remembering. */
	keyPoints: string[];
	/** 1-3 common mistakes with the fix. */
	mistakes: { wrong: string; right: string }[];
	/** 1-2 interview questions with a short model answer. */
	interview: { q: string; a: string }[];
	code?: CodeSample;
	lab?: LabSlug;
	related: ConceptSlug[];
	sources: Source[];
};

export type Practice = {
	id: string;
	title: string;
	group:
		| "Before you build"
		| "Prompts and context"
		| "RAG"
		| "Agents"
		| "Testing"
		| "Production";
	why: string;
	/** 2-4 concrete actions. */
	how: string[];
	sources: Source[];
};

export type Day = {
	day: number;
	week: Week;
	title: string;
	/** What exists at the end of the day that did not exist before. */
	outcome: string;
	minutes: number;
	/** Days with the same topic are shown as parts of one bigger thing. */
	topic?: string;
	/** A catch-up day. It lists what is still open in its week. */
	rest?: true;
	/** New lessons of this day. Each lesson belongs to exactly one day. */
	concepts: ConceptSlug[];
	/** Older lessons that help today. */
	review?: ConceptSlug[];
	tasks: string[];
	/** The 10-minute version for low-energy days. */
	tiny: string;
	lab?: LabSlug;
	/** A mouse game that fits the day. */
	game?: LabSlug;
	code?: CodeSample;
	check?: { q: string; a: string };
	links?: { label: string; href: string }[];
};
