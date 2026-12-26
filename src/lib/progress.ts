/** Everything you can tick, and what it means for a day. */
import { days } from "#/content/plan";
import type { ConceptSlug, Day, LabSlug } from "#/content/types";
import { createFlagStore, type Flags } from "./flagStore";

/** The old 28-day plan had the same first week, so those ticks stay. */
function ticksFromOldPlan(): Flags {
	const old = JSON.parse(localStorage.getItem("dontstudy.progress.v1") ?? "{}");
	return Object.fromEntries(
		Object.keys(old)
			.filter((key) => Number.parseInt(key, 10) <= 6)
			.map((key) => [key, true] as const),
	);
}

const store = createFlagStore("dontstudy.progress.v2", ticksFromOldPlan);

/** A lesson or a game is ticked once and counts on every page. */
export const learnKey = (slug: ConceptSlug) => `learn:${slug}`;
export const playKey = (slug: LabSlug) => `play:${slug}`;
export const tinyKey = (day: Day) => `${day.day}:tiny`;
export const laterKey = (day: Day) => `${day.day}:later`;
export const tick = store.set;

export type Item = { key: string } & (
	| { kind: "learn"; concept: ConceptSlug }
	| { kind: "play"; toy: LabSlug }
	| { kind: "build"; text: string }
	| { kind: "explain"; question: string; answer: string }
);

function makeItems(day: Day): Item[] {
	const items: Item[] = day.concepts.map((concept) => ({
		kind: "learn",
		key: learnKey(concept),
		concept,
	}));
	for (const toy of [day.game, day.lab])
		if (toy) items.push({ kind: "play", key: playKey(toy), toy });
	for (const [index, text] of day.tasks.entries())
		items.push({ kind: "build", key: `${day.day}:${index}`, text });
	if (day.check)
		items.push({
			kind: "explain",
			key: `${day.day}:explain`,
			question: day.check.q,
			answer: day.check.a,
		});
	return items;
}
const itemsByDay = new Map(days.map((day) => [day.day, makeItems(day)]));

/** All checks of one day, in the order to do them. */
export function itemsOf(day: Day) {
	return itemsByDay.get(day.day) ?? [];
}

export function openItems(done: Flags, day: Day) {
	return itemsOf(day).filter((item) => !done[item.key]);
}

/** A day is done only when every check is ticked. The 10-minute version keeps it open. */
export function isDayDone(done: Flags, day: Day) {
	return openItems(done, day).length === 0;
}

/** The reader moved on and wants to come back. */
export function isForLater(done: Flags, day: Day) {
	return Boolean(done[laterKey(day)]) && !isDayDone(done, day);
}

export function useProgress() {
	const done = store.useFlags();
	const open = days.filter((day) => !isDayDone(done, day));
	return {
		done,
		/** The first open day that is not left for later. */
		today:
			open.find((day) => !isForLater(done, day)) ??
			open[0] ??
			days[days.length - 1],
		finished: days.length - open.length,
		daysLeft: open.length,
		minutesLeft: open.reduce((sum, day) => sum + day.minutes, 0),
		toggle: store.toggle,
	};
}
