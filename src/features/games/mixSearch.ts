import data from "./mix-data.json";

/** The usual constant of reciprocal rank fusion. It keeps place 1 from winning by too much. */
const K = 60;

export const { docs, questions } = data;
export type Question = (typeof questions)[number];
export type Row = {
	id: number;
	text: string;
	wordPlace: number | null;
	meaningPlace: number | null;
	points: number;
};

/** Place 1 is the best score. A text with score 0 shares no word with the question and gets no place. */
function toPlaces(scores: number[]) {
	const places: (number | null)[] = scores.map(() => null);
	scores
		.map((score, index) => ({ score, index }))
		.filter((item) => item.score > 0)
		.sort((a, b) => b.score - a.score || a.index - b.index)
		.forEach((item, position) => {
			places[item.index] = position + 1;
		});
	return places;
}

/** Joins both rankings by place, not by score. `meaning` is the weight of the meaning search, from 0 to 1. */
export function mixRankings(question: Question, meaning: number): Row[] {
	const words = toPlaces(question.words);
	const vectors = toPlaces(question.meaning);
	return docs
		.map((doc, index) => {
			const wordPlace = words[index];
			const meaningPlace = vectors[index];
			const points =
				(wordPlace ? (1 - meaning) / (K + wordPlace) : 0) +
				(meaningPlace ? meaning / (K + meaningPlace) : 0);
			return { ...doc, wordPlace, meaningPlace, points };
		})
		.filter((row) => row.points > 0)
		.sort((a, b) => b.points - a.points || a.id - b.id);
}

/** Place of the right answer, or null when the search does not return it. */
export function answerPlace(question: Question, meaning: number) {
	const place =
		mixRankings(question, meaning).findIndex(
			(row) => row.id === question.answer,
		) + 1;
	return place || null;
}

export function countRight(meaning: number) {
	return questions.filter((question) => answerPlace(question, meaning) === 1)
		.length;
}

export const bestCount = Math.max(
	...Array.from({ length: 11 }, (_, step) => countRight(step / 10)),
);
