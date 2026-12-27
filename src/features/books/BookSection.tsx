import { Link } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { Reveal } from "#/components/motion/Reveal";
import { buttonClass } from "#/components/ui/Button";
import type { Book } from "#/content/books";
import { chapterKey, ownKey, toggleShelf, useShelf } from "#/lib/shelf";
import { BookCover } from "./BookCover";
import { CopyIsbn } from "./CopyIsbn";

export function BookSection({ book }: { book: Book }) {
	const shelf = useShelf();
	const owned = Boolean(shelf[ownKey(book.id)]);
	const read = book.chapters.filter(
		(_, index) => shelf[chapterKey(book.id, index + 1)],
	).length;
	const titleId = `${book.id}-title`;
	return (
		<section
			id={book.id}
			aria-labelledby={titleId}
			className="scroll-mt-16 border-ink border-t-2 py-10"
		>
			<Reveal>
				<div className="grid gap-x-16 gap-y-8 lg:grid-cols-[auto_minmax(0,1fr)]">
					<div data-reveal>
						<BookCover book={book} owned={owned} />
						<label className="mt-6 flex min-h-11 w-fit cursor-pointer items-center gap-3 font-semibold text-lg">
							<input
								type="checkbox"
								className="size-6 accent-tick"
								checked={owned}
								onChange={() => toggleShelf(ownKey(book.id))}
							/>
							I have this book
						</label>
					</div>
					<div data-reveal>
						<p>
							{owned ? (
								<span className="font-semibold text-tick">On your shelf</span>
							) : (
								<span className="mark font-semibold">Buy later</span>
							)}
						</p>
						<h2 id={titleId} className="mt-3 font-bold text-3xl sm:text-4xl">
							{book.title}
						</h2>
						<p className="mt-2 text-lg">{book.subtitle}</p>
						<p className="mt-1 text-ink-soft">
							{book.authors}. {book.facts}.
						</p>
						<dl className="mt-6 grid gap-x-12 gap-y-5 md:grid-cols-2">
							<Fact name="Why it helps you">{book.why}</Fact>
							<Fact name="When to read it">{book.when}</Fact>
							<Fact name="When you buy it">
								{book.buy}
								<CopyIsbn isbn={book.isbn} />
							</Fact>
							<Fact name="Free until then">
								<ul>
									{book.free.map((item) => (
										<li key={item.href} className="mb-1.5">
											<Out href={item.href}>{item.label}</Out>
											<span className="text-ink-soft">, {item.note}</span>
										</li>
									))}
								</ul>
							</Fact>
						</dl>
						<p className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
							<a
								href={book.amazon}
								target="_blank"
								rel="noreferrer"
								className={buttonClass()}
							>
								<span>
									Buy on Amazon<span className="sr-only">: {book.title}</span>
								</span>
								<ExternalLink aria-hidden size={18} />
							</a>
							<Out href={book.site.href}>{book.site.label}</Out>
						</p>
					</div>
				</div>

				<h3 className="mt-10 font-bold text-2xl">
					Chapters{" "}
					<span className="font-normal text-ink-soft text-lg tabular-nums">
						{read} of {book.chapters.length} read
					</span>
				</h3>
				<ol className="mt-3 gap-x-16 border-rule border-t lg:columns-2">
					{book.chapters.map((chapter, index) => {
						const key = chapterKey(book.id, index + 1);
						return (
							<li
								key={chapter.title}
								className="break-inside-avoid border-rule border-b py-2.5"
							>
								<label className="flex min-h-9 cursor-pointer items-start gap-3 text-lg">
									<input
										type="checkbox"
										className="mt-0.5 size-6 shrink-0 accent-tick"
										checked={Boolean(shelf[key])}
										onChange={() => toggleShelf(key)}
									/>
									<span className="flex gap-3">
										<span className="w-6 shrink-0 font-bold text-pen tabular-nums">
											{index + 1}
										</span>
										<span>
											<span className="penline font-semibold">
												{chapter.title}
											</span>
										</span>
									</span>
								</label>
								{chapter.first && (
									<p className="mt-0.5 pl-9 sm:pl-[4.5rem]">
										<span className="mark font-semibold">Read first</span>{" "}
										{chapter.first}
									</p>
								)}
								{chapter.lessons && chapter.lessons.length > 0 && (
									<p className="pl-9 text-ink-soft sm:pl-[4.5rem]">
										Lessons:{" "}
										{chapter.lessons.map((lesson, place) => (
											<span key={lesson.slug}>
												{place > 0 && ", "}
												<Link
													to="/concepts/$slug"
													params={{ slug: lesson.slug }}
													className="underline underline-offset-4 hover:text-ink"
												>
													{lesson.title}
												</Link>
											</span>
										))}
									</p>
								)}
							</li>
						);
					})}
				</ol>
			</Reveal>
		</section>
	);
}

function Fact({ name, children }: { name: string; children: React.ReactNode }) {
	return (
		<div>
			<dt className="font-bold text-lg">{name}</dt>
			<dd className="mt-1 max-w-[52ch]">{children}</dd>
		</div>
	);
}

function Out({ href, children }: { href: string; children: string }) {
	return (
		<a
			href={href}
			target="_blank"
			rel="noreferrer"
			className="font-semibold text-pen underline underline-offset-4 hover:text-ink"
		>
			{children}
			<ExternalLink aria-hidden size={15} className="ml-1 inline-block" />
		</a>
	);
}
