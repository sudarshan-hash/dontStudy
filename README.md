# dontStudy

**Don't ~~study~~. Build.** A 42-day interactive plan to get ready for AI Engineer and Agentic AI jobs.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/home-dark.webp">
  <img src="docs/images/home-light.webp" alt="Home page: the words Don't study, Build, beside a pile of stickers with skills such as LangGraph, RAG and MCP">
</picture>

It is for developers who know some Python and want to build with LLMs: prompts, RAG, tool calling, agents, LangChain, LangGraph, testing and deployment. You don't train models. You learn each topic by building with it, about one hour a day.

## What is inside

| | |
|---|---|
| **42-day plan** | Each day has steps to tick: Learn, Play, Build and Explain. Big topics get two days. |
| **37 short lessons** | One idea each, with common mistakes, interview questions and sources. |
| **9 games and 6 labs** | You make the choices of an AI engineer and see what goes wrong. |
| **Job chart** | The skills that 24 real AI engineer job posts in India ask for. |
| **Checklist and books** | Habits for your own project, and three books to read next. |

## Take a look

**What happens after you press Enter.** One question travels from the chat box to an answer with its source.

![Five steps: the question becomes tokens, the app finds the closest notes, everything goes into the context window, the model picks the next token, and the answer comes back with its source](docs/images/press-enter.webp)

**What job posts ask for.** Point at a dot to see the company, the skill, and whether it is a must-have.

![Job chart: skills as rows and 24 jobs as columns of dots, with a card that says RAG is a must-have for one job](docs/images/job-chart.webp)

**Draw the agent.** Connect the boxes, and the page writes the LangGraph code for your drawing.

![Game: a finished drawing with START, model, tools and END, beside the LangGraph code it created](docs/images/draw-the-agent.webp)

**The plan remembers where you are.** A day stays open until every step is ticked. On a tired day there is a 10-minute version.

![Plan page: 8 of 42 days done, and the steps of day 9](docs/images/plan.webp)

It works on phones too.

![Three phone screens: the plan, the games and day 9](docs/images/phone.webp)

## The six weeks

| Week | Topic | What you build |
|---|---|---|
| 1 | LLM basics | An API that streams answers and saves every chat |
| 2 | RAG | An API that names its source and can say "I don't know" |
| 3 | RAG that works | A test set, better search and safe questions to your database |
| 4 | Agents by hand | An agent with tools, limits and a person who approves |
| 5 | Agentic AI | The same agent in LangChain, LangGraph and your own harness |
| 6 | Production and interviews | A live link, a README with real scores and three applications |

## Run it

You need [Node.js](https://nodejs.org) 22.12 or newer and [pnpm](https://pnpm.io/installation).

```bash
git clone https://github.com/sudarshan-hash/dontStudy.git
cd dontStudy
pnpm install
pnpm dev
```

Open http://localhost:3000 and press **Start day 1**. The site needs no account and no API key. The exercises use Python and free local models with [Ollama](https://ollama.com).

Your progress is saved only in your browser, so use the same browser each time.

## How it is made

Built with [TanStack Start](https://tanstack.com/start) (React 19), TypeScript, Tailwind CSS 4, GSAP and Vite.

- **Real data in the games.** The search labs use real results from the `bge-m3` embedding model, and one game compares them with BM25 keyword search.
- **Tested code.** 18 of the 20 code samples in the lessons were run. The page marks the ones that were not.
- **For every way to use it.** Every drag also works with a tap or the keyboard. Animations stop if your system asks for less motion. There is a light and a dark theme.
- **No backend.** Lessons, plan and job posts are typed TypeScript files, so a wrong link between them fails the type check. The build turns every page into a ready HTML file, so any static host can serve it.

| Command | What it does |
|---|---|
| `pnpm dev` | Start the site for development |
| `pnpm build` | Build for production into `dist/` |
| `pnpm preview` | Look at the production build |
| `pnpm typecheck` | Check TypeScript |
| `pnpm check` | Check formatting and lint rules |
| `pnpm fix` | Fix formatting and simple lint problems |

To change something, start in `src/content/`: `plan.ts`, `concepts.ts`, `jobs.ts`, `practices.ts` and `books.ts`. The guides explain the rest: [architecture](docs/ARCHITECTURE.md), [content](docs/CONTENT.md) and [design](docs/DESIGN.md).

## Good to know

- The job posts were read on 26 December 2026. They were found with the words LangChain and LangGraph, so both look more common here than they are. The page shows a wider count of 30 posts beside them.
- AI tools change fast. If a lesson and the official docs disagree, trust the docs.
- Found a mistake? Please [open an issue](https://github.com/sudarshan-hash/dontStudy/issues).

## Sources and rights

The lessons are written in our own words. The main sources are *AI Engineering* by Chip Huyen (O'Reilly), Redis's guide to RAG and the official docs, and each lesson names its own. The book covers belong to O'Reilly Media, Shroff Publishers and Pearson.

© 2026 Sudarshan Tambe. All rights reserved, all excuses deleted.
