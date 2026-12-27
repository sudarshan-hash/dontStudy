import { Link } from "@tanstack/react-router";
import { ArrowRight, ArrowUp } from "lucide-react";
import type { ReactNode } from "react";
import { Button, buttonClass } from "#/components/ui/Button";
import { useProgress } from "#/lib/progress";
import { scrollToTop, topIfHere } from "#/lib/scroll";
import { Logo } from "./Logo";
import { pages } from "./pages";

const linkClass =
	"inline-flex min-h-10 items-center underline-offset-4 hover:text-pen hover:underline";

export function Footer() {
	const { today } = useProgress();

	function backToTop() {
		scrollToTop();
		// The keyboard continues at the top too.
		document.getElementById("main")?.focus({ preventScroll: true });
	}

	return (
		<footer className="mt-24 border-ink border-t-2 bg-sheet">
			<div className="mx-auto max-w-[88rem] px-4 pt-10 pb-6 sm:px-8">
				<div className="grid gap-x-12 gap-y-9 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.7fr)_minmax(0,1.2fr)_minmax(0,1.4fr)]">
					<div>
						<Link
							to="/"
							onClick={topIfHere}
							aria-label="dontStudy, home"
							className="inline-flex min-h-11 items-center"
						>
							<Logo />
						</Link>
						<p className="mt-1 max-w-[36ch] text-lg">
							Get ready for AI Engineer and Agentic AI jobs by building, one
							hour a day.
						</p>
						<Link
							to="/day/$day"
							params={{ day: String(today.day) }}
							onClick={topIfHere}
							className={buttonClass("solid", "mt-5")}
						>
							Open day {today.day}
							<ArrowRight aria-hidden size={18} />
						</Link>
					</div>
					<nav aria-label="Footer">
						<Title>Pages</Title>
						<ul>
							{pages.map((page) => (
								<li key={page.to}>
									<Link
										to={page.to}
										onClick={topIfHere}
										className={linkClass}
										activeProps={{ className: "font-semibold underline" }}
									>
										{page.label}
									</Link>
								</li>
							))}
						</ul>
					</nav>
					<div>
						<Title>Go deeper</Title>
						<ul>
							<li>
								<Link to="/books" hash="ai-engineering" className={linkClass}>
									Book: AI Engineering
								</Link>
							</li>
							<li>
								<Link to="/books" hash="ddia" className={linkClass}>
									Book: Designing Data-Intensive Applications
								</Link>
							</li>
							<li>
								<Link
									to="/books"
									hash="pragmatic-programmer"
									className={linkClass}
								>
									Book: The Pragmatic Programmer
								</Link>
							</li>
							<li>
								<a href="https://academy.langchain.com/" className={linkClass}>
									LangChain Academy, free course
								</a>
							</li>
							<li>
								<a
									href="https://docs.langchain.com/oss/python/langgraph/overview"
									className={linkClass}
								>
									LangGraph docs
								</a>
							</li>
						</ul>
					</div>
					<div className="space-y-3 text-ink-soft">
						<Title>Good to know</Title>
						<p>
							Your progress is saved only in this browser. If you clear site
							data, it is gone.
						</p>
						<p>
							Lessons are in our own words. The main sources are{" "}
							<cite>AI Engineering</cite> by Chip Huyen, Redis's guide to RAG
							and the official docs.
						</p>
					</div>
				</div>
				<div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-rule border-t pt-5">
					<div>
						<p className="font-hand text-2xl">
							Don't <s className="decoration-2 decoration-red">study</s>. Build.
						</p>
						<p className="mt-1 text-ink-soft">
							© {new Date().getFullYear()}{" "}
							<strong className="text-ink">Sudarshan Tambe</strong>. All rights
							reserved, all excuses{" "}
							<s className="decoration-2 decoration-red">reserved</s> deleted.
						</p>
					</div>
					<Button tone="outline" onClick={backToTop}>
						<ArrowUp aria-hidden size={18} />
						Back to top
					</Button>
				</div>
			</div>
		</footer>
	);
}

function Title({ children }: { children: ReactNode }) {
	return <h2 className="mb-1.5 font-bold text-ink text-lg">{children}</h2>;
}
