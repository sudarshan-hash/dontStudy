# Design guide

**Idea:** a school notebook that tells you not to study. "study" is crossed out in red pen and "Build." is highlighted. Everything visual comes from that notebook.

## Colours

Tokens are in `src/styles.css`, with light and dark values together. Use the Tailwind names, never raw hex.

| Token | Use |
|---|---|
| `paper`, `sheet` | Page background, and panels on top of it |
| `ink`, `ink-soft` | Main text, supporting text |
| `rule`, `track` | Thin lines, empty slider and chart parts |
| `pen` with `on-pen` | Links, main buttons, active things |
| `hi` with `on-hi` | Highlighter: the one thing that matters now |
| `red` | Teacher's pen: mistakes, things that are lost |
| `tick` | Done and correct |

## Type

- **Anek Latin** for everything. The `display` class is the heavy, narrow style for page titles.
- **Kalam** (`font-hand`) is handwriting, for analogies, short notes and answers only.
- **JetBrains Mono** for code and changing numbers.

## Layout

- Lists are ruled lines, not card grids. Panels are for labs, code and the yellow "Remember this" note.
- `.ruled` paper with a red margin is only for the hero. The hero text sits on the lines, so keep its line height equal to the line distance.
- A hover must explain what is under the mouse, in words, right beside it. Highlight one thing in yellow and let the rest fade.
- A picture must make sense without its text: name every object and use the same example from start to end. No plain dots without names.
- **Everything must be readable on a laptop screen of 1536 by 730.** Page titles use `.page-title` and section titles use `.title`. Both also depend on the screen height (`svh`).
- A page header stays small enough that the first real content is visible without scrolling.
- A section should fit on one screen. If it doesn't, use columns, or put details in `<details>`. Only one sticky thing at a time, and it must leave most of the screen free.
- On phones the menu is a tab bar with icons and labels, and a yellow highlighter slides to the current page. Five tabs are the maximum. The header keeps the logo, today's day and the theme button.
- The footer is a `sheet` panel with four parts: today's day, pages, go deeper, good to know. It ends with "Back to top".
- A book is its real cover on drawn pages. The cover opens under the mouse and shows "buy later" or "mine!". The same words are also beside it as text.
- No shadows, gradients or glows. `rounded-lg` for controls, `rounded-xl` for panels.

## Motion

- Import from `#/lib/gsap`, never from `gsap`. Plugins are registered there once.
- Put every animation behind `MOTION_OK` with `gsap.matchMedia()`, or use `motionDuration()` in event handlers.
- Each animation must explain or confirm something: a strike-through, a filling bar, a stamp for a finished day or a pinned job. No endless loops.
- Animate transform and opacity. The end state must be right when motion is off.
- `<Reveal>` with `data-reveal` children handles normal scroll-in.
- `burst()` throws paper bits. Use it only when something is really finished.

## Drag and drop

Use `Board`, `Card` and `Zone` from `components/play/Board.tsx`. The board only reports `onPlace(card, zone)`; the game keeps the state.

- Mouse and pen drag. Touch and keyboard choose a card and then a place, so a finger can always scroll the page. Every new interaction needs such a second way.
- A card's `id` must be unique on the page. It is also the key for the glide to its new place.
- Give a `Zone` its look with `tone`, not with border classes, because those would clash.
- Keep cards and zones on one screen at desktop width. The page scrolls when a card is near the edge, but that is only the backup.
- A wrong move gets a reason, never only a red mark.
- Stickers with a border are links to a lesson. Yellow ones are tools with a name, white ones are ideas.
- `Knob` is the dial. A hidden range input inside it handles the arrow keys and screen readers.
