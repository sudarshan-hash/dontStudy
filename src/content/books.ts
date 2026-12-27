import aiEngineering from "#/assets/books/ai-engineering.webp";
import ddia from "#/assets/books/ddia-2e.webp";
import pragmaticProgrammer from "#/assets/books/pragmatic-programmer-20th.webp";
import { concepts } from "./concepts";
import type { ConceptSlug } from "./types";

/** Facts read on 26 and 27 December 2026 on the authors' and publishers' own pages. Chapter titles are the real ones. */
export type Book = {
	/** Also the anchor on the page: /books#ai-engineering */
	id: "ai-engineering" | "ddia" | "pragmatic-programmer";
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
	/** The Amazon page of exactly this ISBN. */
	amazon: string;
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
		facts: "Shroff/O'Reilly, Indian edition in full colour, 2024, 536 pages",
		isbn: "9789355426666",
		cover: aiEngineering,
		why: "It is the main book behind this site. It explains how to build with ready models: prompts, RAG, agents, testing and running costs.",
		when: "Together with the plan. Finish a lesson first, then read the chapter it names.",
		buy: 'The cover shows an owl on a branch and a red "Full Colour Edition" sticker. It is not a code book, so keep building beside it.',
		amazon: "https://www.amazon.in/dp/9355426666",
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
		facts:
			"Shroff/O'Reilly, second edition, Indian edition in black and white, 2026, 672 pages",
		isbn: "9789368089049",
		cover: ddia,
		why: "AI apps still need databases, queues and servers that don't lose data. This book explains the choices behind them, and system design interviews ask about the same choices.",
		when: "After the 42 days, slowly. One chapter in one or two weeks is a good speed.",
		buy: 'Look for "2nd Edition" in the corner of a white cover, and a black "Grayscale Indian Reprint" sticker. The first edition is from 2017 and has a red cover.',
		amazon: "https://www.amazon.in/dp/9368089043",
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
	{
		id: "pragmatic-programmer",
		title: "The Pragmatic Programmer",
		subtitle: "Your Journey to Mastery",
		authors: "David Thomas and Andrew Hunt",
		facts:
			"Pearson, 20th Anniversary Edition, Indian edition in black and white, 322 pages",
		isbn: "9789353949433",
		cover: pragmaticProgrammer,
		why: "An AI app is still normal software. This book teaches the habits that keep code easy to change: small steps, tests, clear names, and each fact in only one place. It works for every programming language.",
		when: "Any time, also during the 42 days. Each topic is only two to ten pages, so one topic fits into a tired evening.",
		buy: 'Look for "20th Anniversary Edition" on a dark cover with wood tools and a red corner. The first edition is from 1999.',
		amazon: "https://www.amazon.in/dp/9353949432",
		site: {
			label: "The authors' page for the book",
			href: "https://pragprog.com/titles/tpp20/the-pragmatic-programmer-20th-anniversary-edition/",
		},
		free: [
			{
				label: "The Evils of Duplication",
				href: "https://media.pragprog.com/titles/tpp20/dry.pdf",
				note: "a PDF from chapter 2, about keeping each fact in one place",
			},
			{
				label: "Don't Outrun Your Headlights",
				href: "https://media.pragprog.com/titles/tpp20/dont-outrun-your-headlights.pdf",
				note: "a short PDF from chapter 4, about small steps",
			},
		],
		chapters: [
			{ title: "A Pragmatic Philosophy" },
			{
				title: "A Pragmatic Approach",
				first: "It helps you start a project with a small version that works.",
			},
			{ title: "The Basic Tools" },
			{ title: "Pragmatic Paranoia" },
			{ title: "Bend, or Break" },
			{ title: "Concurrency" },
			{
				title: "While You Are Coding",
				first: "You should know why code works, also when AI wrote it.",
			},
			{ title: "Before the Project" },
			{ title: "Pragmatic Projects" },
		],
	},
];
