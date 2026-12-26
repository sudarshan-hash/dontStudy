import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Suspense } from "react";
import { Reveal } from "#/components/motion/Reveal";
import { Doodle } from "#/components/play/Doodle";
import { buttonClass } from "#/components/ui/Button";
import { games } from "#/features/labs/meta";
import { labs } from "#/features/labs/registry";

/** The LangGraph game, ready to play, and then the list of all games. */
export function PlayNow() {
	const DrawGraph = labs["draw-graph"];
	return (
		<section
			aria-labelledby="try-title"
			className="mx-auto max-w-[88rem] px-4 pt-16 sm:px-8 sm:pt-20"
		>
			<Reveal>
				<h2 id="try-title" data-reveal className="display title">
					Draw an agent. Get the LangGraph code.
				</h2>
				<div data-reveal className="mt-5 min-h-[44rem]">
					<Suspense
						fallback={<p className="text-ink-soft">Loading the game...</p>}
					>
						<DrawGraph />
					</Suspense>
				</div>
				<h3 data-reveal className="mt-14 font-bold text-3xl">
					{games.length} games for your mouse
				</h3>
				<ul className="mt-4 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
					{games.map((game) => (
						<li key={game.slug} data-reveal className="border-rule border-t">
							<Link
								to="/labs/$slug"
								params={{ slug: game.slug }}
								className="flex items-center gap-4 py-3.5"
							>
								<Doodle slug={game.slug} className="size-12 text-pen" />
								<span>
									<span className="block font-bold text-xl">
										<span className="sweep">{game.title}</span>
									</span>
									<span className="block text-ink-soft">{game.question}</span>
								</span>
							</Link>
						</li>
					))}
				</ul>
				<Link to="/labs" className={buttonClass("quiet", "mt-6")}>
					See all games and labs <ArrowRight aria-hidden size={18} />
				</Link>
			</Reveal>
		</section>
	);
}
