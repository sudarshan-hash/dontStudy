export type ItemKind = "system" | "user" | "model" | "document";
export type ContextItem = {
	id: string;
	kind: ItemKind;
	text: string;
	tokens: number;
};
export type FittedWindow = {
	inside: ContextItem[];
	dropped: ContextItem[];
	used: number;
};

export function sumTokens(items: ContextItem[]) {
	return items.reduce((sum, item) => sum + item.tokens, 0);
}

/**
 * Decides what the model can see. `items` is the full history, oldest first.
 * The oldest items are dropped until the rest fits in `room` tokens.
 */
export function fitWindow(
	items: ContextItem[],
	room: number,
	keepSystem: boolean,
): FittedWindow {
	const isSafe = (item: ContextItem) => keepSystem && item.kind === "system";
	const dropped = new Set<ContextItem>();
	let used = sumTokens(items);
	for (const item of items) {
		if (used <= room) break;
		if (isSafe(item)) continue;
		dropped.add(item);
		used -= item.tokens;
	}
	return {
		inside: items.filter((item) => !dropped.has(item)),
		dropped: items.filter((item) => dropped.has(item)),
		used,
	};
}
