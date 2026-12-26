/** A chip on the screen. It holds more than one id when a single letter was cut into several tokens. */
export type TokenPiece = { start: number; text: string; ids: number[] };

type Decode = (ids: number[]) => string;

/** Removes characters that do not survive encoding to bytes and back, so pieces can be matched to the text. */
export function cleanText(text: string) {
	return text.replace(/\p{Surrogate}/gu, "\uFFFD").replace(/\uFEFF/g, "");
}

/** Positions where one visible letter ends and the next begins. In Hindi, "मु" is one letter made of two characters. */
export function letterEdges(text: string): Set<number> {
	const edges = new Set([text.length]);
	if (typeof Intl.Segmenter === "function") {
		for (const { index } of new Intl.Segmenter(undefined, {
			granularity: "grapheme",
		}).segment(text))
			edges.add(index);
		return edges;
	}
	for (const match of text.matchAll(/\P{M}/gu)) edges.add(match.index);
	return edges;
}

/**
 * Turns token ids into pieces that are safe to draw. A token can end in the middle of a letter,
 * so ids are joined until the text they make is a run of whole letters.
 */
export function toPieces(
	text: string,
	ids: number[],
	decode: Decode,
): TokenPiece[] {
	const edges = letterEdges(text);
	const pieces: TokenPiece[] = [];
	let start = 0;
	let open: number[] = [];
	for (const id of ids) {
		open.push(id);
		const part = decode(open);
		const end = start + part.length;
		if (part === "" || !text.startsWith(part, start) || !edges.has(end))
			continue;
		pieces.push({ start, text: part, ids: open });
		start = end;
		open = [];
	}
	if (open.length > 0)
		pieces.push({ start, text: text.slice(start), ids: open });
	return pieces;
}

/** Counts characters the way a person does: one emoji is one, not two. */
export function countCharacters(text: string) {
	return [...text].length;
}
