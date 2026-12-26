# dontStudy

A 42-day plan to get ready for AI Engineer and Agentic AI jobs: LLMs, RAG, agents, LangChain, LangGraph, agent harnesses, testing and deployment. You learn each topic by building with it. It is an animated website that runs on your own computer: a daily plan with checks, 37 short lessons, 9 mouse games, 6 interactive labs, a best-practice checklist, a page with two books to buy, and a chart of what 24 real job posts ask for.

## Run it

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000. Progress is saved in your browser, not on a server, so always use the same browser.

## Use it

1. Open **Plan** and press Start. One day is about one hour.
2. **Learn** the short lesson, **Play** the game, **Build** the code yourself, and **Explain** it out loud. Tick each one.
3. Tired? Choose "Only 10 minutes". Not finished? The day stays open.

| Page | What it is for |
|---|---|
| Plan | What to do today, and how far you are |
| Concepts | 37 short lessons with sources and interview questions |
| Play | Games and labs that show one idea each |
| Practices | A checklist for your own project |
| Books | Which edition to buy, what to read first, and free reading until then |

Write your own project code in another folder, not in this one.

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Start the site for development |
| `pnpm build` | Build for production into `dist/` |
| `pnpm preview` | Look at the production build |
| `pnpm typecheck` | Check TypeScript |
| `pnpm check` | Check formatting and lint rules |
| `pnpm fix` | Fix formatting and simple lint problems |

## Where things are

- Change the plan: `src/content/plan.ts`
- Change a lesson: `src/content/concepts.ts`
- Change the job posts and the 2026 news on the home page: `src/content/jobs.ts`
- Change the checklist: `src/content/practices.ts`
- Change a book: `src/content/books.ts`, with its cover in `src/assets/books/`
- Change a lab: `src/features/labs/`
- Change a game: `src/features/games/`

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/CONTENT.md](docs/CONTENT.md) and [docs/DESIGN.md](docs/DESIGN.md).
