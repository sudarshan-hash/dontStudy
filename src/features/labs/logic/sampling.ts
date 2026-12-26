export type Chance = {
	/** Chance after temperature, before top-p. */
	before: number;
	/** False when top-p removed the word. */
	kept: boolean;
	/** Final chance. The kept words share 100%. */
	after: number;
};

/** Turns scores into chances that add up to 1. Temperature 0 gives everything to the top score. */
export function softmax(scores: number[], temperature: number): number[] {
	const top = Math.max(...scores);
	if (temperature <= 0) {
		const winner = scores.indexOf(top);
		return scores.map((_, i) => (i === winner ? 1 : 0));
	}
	// Subtracting the top score keeps exp() small. It does not change the result.
	const weights = scores.map((score) => Math.exp((score - top) / temperature));
	const total = weights.reduce((sum, weight) => sum + weight, 0);
	return weights.map((weight) => weight / total);
}

/** Keeps the most likely words, in order, until their chances add up to topP. Always keeps at least one. */
export function topPKeep(chances: number[], topP: number): boolean[] {
	const kept = chances.map(() => false);
	const order = chances
		.map((_, i) => i)
		.sort((a, b) => chances[b] - chances[a]);
	let sum = 0;
	for (const i of order) {
		if (topP < 1 && sum >= topP - 1e-9) break;
		kept[i] = true;
		sum += chances[i];
	}
	return kept;
}

export function wordChances(
	scores: number[],
	temperature: number,
	topP: number,
): Chance[] {
	const before = softmax(scores, temperature);
	// At temperature 0 the winner already has 100%, so top-p has nothing to do.
	const kept = topPKeep(before, temperature <= 0 ? 1 : topP);
	const keptSum = before.reduce(
		(sum, chance, i) => (kept[i] ? sum + chance : sum),
		0,
	);
	return before.map((chance, i) => ({
		before: chance,
		kept: kept[i],
		after: kept[i] ? chance / keptSum : 0,
	}));
}

/** Picks an index by chance. `random` is a number from 0 up to, but not including, 1. */
export function pickIndex(chances: number[], random: number): number {
	let sum = 0;
	let last = 0;
	for (const [i, chance] of chances.entries()) {
		if (chance <= 0) continue;
		sum += chance;
		last = i;
		if (random < sum) return i;
	}
	return last;
}
