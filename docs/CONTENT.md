# Content guide

**Goal:** the reader gets an AI Engineer, AI integration or Agentic AI job. The site teaches how to build with LLMs, not how to train them. The support assistant they build is only the practice project.

**Reader:** a developer who knows Python, FastAPI and PostgreSQL, is new to LLMs, reads English as a second language, and often has little energy after work.

## Rules

- Short, plain sentences. Explain every AI term the first time it appears on a page.
- Never shame the reader for a missed day. No streaks, no guilt.
- Every day needs a visible outcome and a 10-minute version (`tiny`) that is useful alone.
- Weeks 1 to 5 end with a rest and catch-up day: 7, 14, 21, 28, 35. Day 42 is for applying to jobs.
- **A day must fit in 60 to 90 minutes, reading included.** If a topic needs more, make it two days with the same `topic`. The site then shows "part 1 of 2". Don't squeeze it into one day.
- Each task is one step the reader can tick when it works. Write what to do and what to see, not "learn about X".
- Each lesson belongs to exactly one day, on or before the first day that needs it.
- Lessons are in our own words. Don't paste sentences, tables or code from the book. Name the chapter in `sources`.
- Don't attribute a claim to a source unless you read it there.
- `tested: true` on a code sample means that exact code was run. If you edit the code, run it again or set it to `false`.

- Set `num_ctx` in every Ollama chat sample. Some computers have a very large default, and a small model then takes 12 GB of memory.

## Add or change something

- **A day:** edit `src/content/plan.ts`. `concepts`, `lab` and `game` accept only known names, so TypeScript catches mistakes. Days are numbered, and saved ticks use that number: see "Progress" in `ARCHITECTURE.md` before you move one.
- **A concept:** add its slug to `conceptSlugs` in `types.ts` (plan order), add the entry in `concepts.ts`, and add it to one day in `plan.ts`.
- **A lab or game:** add its slug to `labSlugs`, an entry in `features/labs/meta.ts` with its `kind`, the component, a line in `registry.tsx`, and a drawing in `components/play/Doodle.tsx`. A concept page shows every lab and game that names it in `meta.ts`.
- **A game teaches one decision of an AI engineer.** Say what is invented in the game and what is real data.

## Job posts (`src/content/jobs.ts`)

- Add a job only after you read the post. Write only skills that the post names, with `*` for "nice to have". Set `short: true` if you saw only a list of tools.
- The page must keep its warnings: the posts were found with the words LangChain and LangGraph, and some were read only as a short list. Keep the wider count next to our own.
- When you refresh the posts, change `jobsCheckedOn`, and check the numbers in the text of `features/home/JobSkills.tsx`.
- Every skill needs a lesson. If the posts name a new skill, write the concept first.

## Books (`src/content/books.ts`)

- Many readers can't buy the books yet. The page is a reminder, so keep the exact edition, ISBN and "what to check in the shop" right, and never make a book necessary for the plan.
- Link only to legal free reading, from the authors or their university. Never link to a copied PDF.
- "Buy on Amazon" opens amazon.in, because the job posts are from India. The link must open the same ISBN as the page shows: `amazon.in/dp/` and the 10-digit ISBN. It is a plain link, nobody earns from it. All three books are the Indian editions, which have their own ISBN, number of pages and cover. If you change an edition, change all of these together.
- The lessons under each AI Engineering chapter come from `sources` in `concepts.ts`. Don't write them by hand.
- "Read first" and "when to read" are our advice, not the author's.

## Facts that may go out of date

Checked on 26 December 2026: Ollama's Python calls, `qwen3:4b-instruct` and `bge-m3` (1024 numbers per text), LangChain 1.7 (`create_agent`), LangGraph 1.3, pgvector's SQL, and the MCP Python package 2.4 (`MCPServer`). Check the official docs before changing them. The book facts were read on the same day: the second edition of Designing Data-Intensive Applications on Martin Kleppmann's site, the chapters of AI Engineering in Chip Huyen's GitHub repository. For the second edition of Designing Data-Intensive Applications, O'Reilly's own page was not reachable, so its chapter titles come from search results. The facts of The Pragmatic Programmer were read on 27 December 2026: the chapters and free PDFs on the authors' site (pragprog.com). The ISBN, pages and covers of the three Indian editions were read on amazon.in on the same day, and the ISBNs also on the photos of the back covers.

`harness.py` in the `agent-harness` lesson was run with `qwen3:4b-instruct`: approve, refuse, and a missing price. The amounts the lesson says the model invented come from those runs. Deep Agents was not run, the lesson only links to its docs.
