/** Word positions. `end` is the first word after the range. */
export type WordRange = { start: number; end: number };
export type Segment = WordRange & { chunks: number[]; isAnswer: boolean };

export function splitWords(text: string) {
	return text.trim().split(/\s+/);
}

/** Finds a sentence inside the text, by words. */
export function findWords(words: string[], sentence: string): WordRange {
	const target = splitWords(sentence);
	const start = words.findIndex((_, i) =>
		target.every((word, offset) => words[i + offset] === word),
	);
	if (start === -1) throw new Error(`Sentence not found: ${sentence}`);
	return { start, end: start + target.length };
}

/** Half of the chunk is the most overlap that makes sense. More than that mostly stores copies. */
export function maxOverlap(size: number) {
	return Math.floor(size / 2);
}

/** Cuts every `size` words. Each new chunk starts `overlap` words before the last one ended. */
export function cutIntoChunks(
	wordCount: number,
	size: number,
	overlap: number,
): WordRange[] {
	const step = size - Math.min(overlap, maxOverlap(size));
	const chunks: WordRange[] = [];
	for (let start = 0; start < wordCount; start += step) {
		const end = Math.min(start + size, wordCount);
		chunks.push({ start, end });
		if (end === wordCount) break;
	}
	return chunks;
}

/** Chunks from cuts made by hand. Each cut is the first word of a new chunk. */
export function chunksFromCuts(wordCount: number, cuts: number[]): WordRange[] {
	const starts = [0, ...[...cuts].sort((a, b) => a - b)];
	return starts.map((start, i) => ({ start, end: starts[i + 1] ?? wordCount }));
}

/** Splits the text into runs of words that belong to the same chunks, so each run can get one style. */
export function toSegments(
	wordCount: number,
	chunks: WordRange[],
	answer: WordRange,
): Segment[] {
	const edges = new Set([0, wordCount, answer.start, answer.end]);
	for (const chunk of chunks) edges.add(chunk.start).add(chunk.end);
	const sorted = [...edges].sort((a, b) => a - b);
	return sorted.slice(0, -1).map((start, i) => ({
		start,
		end: sorted[i + 1],
		chunks: chunks.flatMap((chunk, index) =>
			chunk.start <= start && start < chunk.end ? [index] : [],
		),
		isAnswer: answer.start <= start && start < answer.end,
	}));
}

/** Indexes of the chunks that hold the full answer, and of the chunks that hold any part of it. */
export function findAnswer(chunks: WordRange[], answer: WordRange) {
	const indexes = chunks.map((_, i) => i);
	return {
		whole: indexes.filter(
			(i) => chunks[i].start <= answer.start && answer.end <= chunks[i].end,
		),
		touching: indexes.filter(
			(i) => chunks[i].start < answer.end && answer.start < chunks[i].end,
		),
	};
}
