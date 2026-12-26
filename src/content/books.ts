import aiEngineering from "#/assets/books/ai-engineering.webp";
import ddia from "#/assets/books/ddia-2e.webp";
import { concepts } from "./concepts";
import type { ConceptSlug } from "./types";

/** Facts read on 26 December 2026 on the authors' own pages. Chapter titles are the real ones. */
export type Book = {
	/** Also the anchor on the page: /books#ai-engineering */
	id: "ai-engineering" | "ddia";
	title: string;
	subtitle: string;
	authors: string;
	/** Publisher, year, size. */
	facts: string;
	isbn: string;
	cover: string;
	why: string;
	when: string;
	/** What to check in the shop. */
	buy: string;
	site: { label: string; href: string };
	/** Legal and free, for the time before you buy the book. */
	free: { label: string; href: string; note: string }[];
	chapters: {
		title: string;
		/** Set for the chapters to read first, with the reason. */
		first?: string;
		/** Lessons of this site that name the chapter as a source. */
		lessons?: { slug: ConceptSlug; title: string }[];
	}[];
};

const lessonsOf = (chapter: number) =>
	concepts
		.filter((concept) =>
			concept.sources.some((source) => source.chapter === chapter),
		)
		.map(({ slug, title }) => ({ slug, title }));

export const books: Book[] = [
	{
		id: "ai-engineering",
		title: "AI Engineering",
		subtitle: "Building Applications with Foundation Models",
		authors: "Chip Huyen",
		facts: "O'Reilly, 2025, about 500 pages",
		isbn: "9781098166304",
		cover: aiEngineering,
		why: "It is the main book behind this site. It explains how to build with ready models: prompts, RAG, agents, testing and running costs.",
		when: "Together with the plan. Finish a lesson first, then read the chapter it names.",
		buy: "The cover shows an owl on a branch. It is not a code book, so keep building beside it.",
		site: {
			label: "The author's page for the book",
			href: "https://github.com/chiphuyen/aie-book",
		},
		free: [
			{
				label: "Chapter summaries",
				href: "https://github.com/chiphuyen/aie-book/blob/main/chapter-summaries.md",
				note: "by the author, a few minutes for each chapter",
			},
			{
				label: "Agents",
				href: "https://huyenchip.com/2025/01/07/agents.html",
				note: "a long article from the agents part of chapter 6",
			},
		],
		chapters: [
			"Introduction to Building AI Applications with Foundation Models",
			"Understanding Foundation Models",
			"Evaluation Methodology",
			"Evaluate AI Systems",
			"Prompt Engineering",
			"RAG and Agents",
			"Finetuning",
			"Dataset Engineering",
			"Inference Optimization",
			"AI Engineering Architecture and User Feedback",
		].map((title, index) => ({ title, lessons: lessonsOf(index + 1) })),
	},
	{
		id: "ddia",
		title: "Designing Data-Intensive Applications",
		subtitle:
			"The Big Ideas Behind Reliable, Scalable, and Maintainable Systems",
		authors: "Martin Kleppmann and Chris Riccomini",
		facts: "O'Reilly, second edition, March 2026, 670 pages",
		isbn: "9781098119065",
		cover: ddia,
		why: "AI apps still need databases, queues and servers that don't lose data. This book explains the choices behind them, and system design interviews ask about the same choices.",
		when: "After the 42 days, slowly. One chapter in one or two weeks is a good speed.",
		buy: 'Look for "2nd Edition" in the corner of a white cover. The first edition is from 2017 and has a red cover.',
		site: {
			label: "The author's page for the second edition",
			href: "https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html",
		},
		free: [
			{
				label: "Distributed systems lectures",
				href: "https://www.youtube.com/playlist?list=PLeKd45zvjcDFUEv_ohr_HdUFe97RItdiB",
				note: "videos by Martin Kleppmann, good before chapters 6 to 10",
			},
			{
				label: "Notes for the lectures",
				href: "https://www.cl.cam.ac.uk/teaching/2122/ConcDisSys/dist-sys-notes.pdf",
				note: "a PDF from the University of Cambridge",
			},
		],
		chapters: [
			{ title: "Trade-Offs in Data Systems Architecture" },
			{ title: "Defining Nonfunctional Requirements" },
			{
				title: "Data Models and Query Languages",
				first: "You already think in PostgreSQL tables.",
			},
			{
				title: "Storage and Retrieval",
				first: "It helps you understand indexes, also for pgvector.",
			},
			{ title: "Encoding and Evolution" },
			{ title: "Replication" },
			{ title: "Sharding" },
			{
				title: "Transactions",
				first: "Agents that change data need them.",
			},
			{ title: "The Trouble with Distributed Systems" },
			{ title: "Consistency and Consensus" },
			{ title: "Batch Processing" },
			{ title: "Stream Processing" },
			{ title: "A Philosophy of Streaming Systems" },
			{ title: "Doing the Right Thing" },
		],
	},
];
