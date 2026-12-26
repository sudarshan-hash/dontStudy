import { Link } from "@tanstack/react-router";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Reveal } from "#/components/motion/Reveal";
import { buttonClass } from "#/components/ui/Button";
import { news } from "#/content/jobs";

/** Changes from 2026 that decide what is worth learning. */
export function WhatsNew() {
	return (
		<section
			aria-labelledby="new-title"
			className="mx-auto max-w-[88rem] px-4 pt-16 sm:px-8 sm:pt-20"
		>
			<Reveal>
				<h2 id="new-title" data-reveal className="display title">
					What changed in 2026
				</h2>
				<ul className="mt-7 grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
					{news.map((item) => (
						<li
							key={item.mark}
							data-reveal
							className="flex flex-col border-ink border-t-2 pt-4"
						>
							<p className="text-lg leading-snug">
								<strong className="mark">{item.mark}</strong> {item.text}
							</p>
							<p className="mt-2 font-hand text-pen text-xl leading-snug">
								{item.todo}
							</p>
							<p className="mt-auto flex flex-wrap items-center gap-x-5 pt-1">
								<Link
									to="/concepts/$slug"
									params={{ slug: item.concept }}
									className={buttonClass("quiet")}
								>
									Open the lesson <ArrowRight aria-hidden size={18} />
								</Link>
								<a
									href={item.source.href}
									target="_blank"
									rel="noreferrer"
									aria-label={`Source: ${item.source.label}`}
									className="inline-flex min-h-11 items-center gap-1.5 text-ink-soft underline underline-offset-4 hover:text-ink"
								>
									Source
									<ExternalLink aria-hidden size={15} />
								</a>
							</p>
						</li>
					))}
				</ul>
			</Reveal>
		</section>
	);
}
