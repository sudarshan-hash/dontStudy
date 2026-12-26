import type { Book } from "#/content/books";
import { cx } from "#/lib/cx";

/** The real cover on a drawn book. It opens a little under the mouse and shows if you have the book. */
export function BookCover({ book, owned }: { book: Book; owned: boolean }) {
	return (
		<div className="group relative aspect-[720/945] w-[min(62vw,16rem)] perspective-[2200px] lg:w-[min(20rem,40svh)]">
			<span
				aria-hidden
				className="absolute inset-y-1.5 left-2 -right-3 rounded-r-lg border-2 border-ink bg-sheet"
			/>
			<span
				aria-hidden
				className="absolute inset-y-0.5 left-1 -right-1.5 rounded-r-lg border-2 border-ink bg-sheet"
			>
				<span
					className={cx(
						// Only the right third of the page shows when the cover is open.
						"absolute right-0 bottom-[14%] w-[32%] -rotate-6 text-center font-hand text-2xl leading-none",
						owned ? "text-tick" : "text-red",
					)}
				>
					{owned ? (
						"mine!"
					) : (
						<>
							buy
							<br />
							later
						</>
					)}
				</span>
			</span>
			<img
				src={book.cover}
				width={720}
				height={945}
				alt={`Cover of ${book.title} by ${book.authors}`}
				className="relative size-full origin-left rounded-r-lg rounded-l-sm border-2 border-ink object-cover transition-transform duration-500 ease-pen motion-safe:group-hover:-rotate-y-50"
			/>
		</div>
	);
}
