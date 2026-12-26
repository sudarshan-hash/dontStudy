export type MapPoint = { x: number; y: number };
export type Doc = MapPoint & { id: number; text: string };
export type Question = MapPoint & {
	id: string;
	lang: string;
	text: string;
	/** English meaning, for a question in another language. */
	meaning: string | null;
	/** Number of the sentence that answers it, chosen by a person. */
	answer: number | null;
	/** Cosine similarity with each doc, in the same order as `docs`. */
	scores: number[];
};
export type RetrievalData = {
	model: string;
	dimensions: number;
	keptBy2d: number;
	docs: Doc[];
	questions: Question[];
};
export type Match = { doc: Doc; score: number };

/** All docs, best score first. */
export function rankDocs(docs: Doc[], scores: number[]): Match[] {
	return docs
		.map((doc, i) => ({ doc, score: scores[i] }))
		.sort((a, b) => b.score - a.score || a.doc.id - b.doc.id);
}
