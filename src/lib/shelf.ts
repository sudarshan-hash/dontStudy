/** Which books you have, and which chapters you read. */
import { createFlagStore } from "./flagStore";

const store = createFlagStore("dontstudy.books.v1");

export const useShelf = store.useFlags;
export const toggleShelf = store.toggle;
export const ownKey = (book: string) => `${book}:own`;
export const chapterKey = (book: string, chapter: number) =>
	`${book}:${chapter}`;
