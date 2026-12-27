# dontStudy: guide for agents

A learning site that prepares its reader for AI Engineer and Agentic AI jobs: 42-day plan, 37 concepts, 9 mouse games, 6 labs, a page with three books, and a chart of real job posts. The assistant that the reader builds is practice, not the goal, so don't present the site as "build a chatbot". Read the doc that matches your task before editing:

- Structure, routes, progress storage: `docs/ARCHITECTURE.md`
- Plan, lessons, wording, sources: `docs/CONTENT.md`
- Colours, type, layout, animation, drag and drop: `docs/DESIGN.md`

## Working rules

- Use pnpm. Run `pnpm typecheck`, `pnpm check` and `pnpm build` before you say a change is done, and look at the changed page at phone and desktop width, in light and dark. Check hover, 3D and scroll effects in Firefox too.
- The framework is TanStack Start, not Next.js. All route code runs on the server and in the browser.
- Don't edit `src/routeTree.gen.ts`.
- Don't add a library when a few lines or an installed one will do.
- Update the matching doc when you change something it describes.

<!-- intent-skills:start -->
## Skill Loading

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before editing files for a substantial task:
- Run `pnpm exec intent list` from the workspace root to see available local skills.
- If a listed skill matches the task, run `pnpm exec intent load <package>#<skill>` before changing files.
- Use the loaded `SKILL.md` guidance while making the change.
- Monorepos: when working across packages, run the skill check from the workspace root and prefer the local skill for the package being changed.
- Multiple matches: prefer the most specific local skill for the package or concern you are changing; load additional skills only when the task spans multiple packages or concerns.
<!-- intent-skills:end -->
