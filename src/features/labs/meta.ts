import type { ConceptSlug, LabSlug } from "#/content/types";

export type LabMeta = {
	slug: LabSlug;
	title: string;
	question: string;
	/** The lesson behind it. The interview cards use all lessons. */
	concept?: ConceptSlug;
	/** A game gives a star when it is finished. A lab is only for trying things. */
	kind: "game" | "lab";
};

export const labMeta: LabMeta[] = [
	{
		slug: "pack-context",
		title: "Pack the bag",
		question: "What should you send to the model?",
		concept: "context-window",
		kind: "game",
	},
	{
		slug: "rag-machine",
		title: "RAG machine",
		question: "Can you build RAG in the right order?",
		concept: "rag",
		kind: "game",
	},
	{
		slug: "be-the-model",
		title: "You are the model",
		question: "Which tool would you call next?",
		concept: "tool-calling",
		kind: "game",
	},
	{
		slug: "mix-search",
		title: "Word or meaning",
		question: "Which search finds the right text?",
		concept: "hybrid-search",
		kind: "game",
	},
	{
		slug: "spot-attack",
		title: "Catch the trap",
		question: "Which message wants to trick your app?",
		concept: "guardrails",
		kind: "game",
	},
	{
		slug: "pick-fix",
		title: "Which fix?",
		question: "Prompt, RAG, tool or finetuning?",
		concept: "finetuning",
		kind: "game",
	},
	{
		slug: "judge",
		title: "Be the judge",
		question: "How do you know that an answer is good?",
		concept: "evals",
		kind: "game",
	},
	{
		slug: "draw-graph",
		title: "Draw the agent",
		question: "Can you draw an agent in LangGraph?",
		concept: "langgraph",
		kind: "game",
	},
	{
		slug: "interview-deck",
		title: "Interview cards",
		question: "Can you say the answer out loud?",
		kind: "game",
	},
	{
		slug: "tokens",
		title: "Token cutter",
		question: "How does a model see your sentence?",
		concept: "tokens",
		kind: "lab",
	},
	{
		slug: "temperature",
		title: "Temperature dial",
		question: "Why does the same question get different answers?",
		concept: "temperature",
		kind: "lab",
	},
	{
		slug: "context-window",
		title: "Context window",
		question: "Why does a chatbot forget what you said?",
		concept: "context-window",
		kind: "lab",
	},
	{
		slug: "chunking",
		title: "Chunk cutter",
		question: "How big should each piece of a document be?",
		concept: "chunking",
		kind: "lab",
	},
	{
		slug: "retrieval",
		title: "Meaning map",
		question: "How does RAG find the right paragraph?",
		concept: "rag",
		kind: "lab",
	},
	{
		slug: "agent-loop",
		title: "Agent loop",
		question: "What does an agent do between your question and its answer?",
		concept: "agent-loop",
		kind: "lab",
	},
];

export const games = labMeta.filter((item) => item.kind === "game");
export const plainLabs = labMeta.filter((item) => item.kind === "lab");
