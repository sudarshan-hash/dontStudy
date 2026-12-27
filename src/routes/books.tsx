import { createFileRoute } from "@tanstack/react-router";
import { Page, PageHeader } from "#/components/layout/PageHeader";
import { books } from "#/content/books";
import { BookSection } from "#/features/books/BookSection";

export const Route = createFileRoute("/books")({
	head: () => ({ meta: [{ title: "Books | dontStudy" }] }),
	component: Books,
});

function Books() {
	return (
		<Page>
			<PageHeader title="Books to buy when you can">
				<p>
					You don't need them to start. The plan works without them, and each
					book has free reading for now. This page remembers which edition to
					buy and what to read first.
				</p>
			</PageHeader>
			{books.map((book) => (
				<BookSection key={book.id} book={book} />
			))}
			<p className="text-ink-soft">
				Cover pictures: Shroff/O'Reilly and Pearson.
			</p>
		</Page>
	);
}
