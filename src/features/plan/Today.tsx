import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { buttonClass } from "#/components/ui/Button";
import { partOf } from "#/content/plan";
import { itemsOf, tick, useProgress } from "#/lib/progress";
import { ItemText } from "./CheckRow";

const names = {
	learn: "Learn",
	play: "Play",
	build: "Build",
	explain: "Explain",
};

/** The open day with all its checks, ready to tick. */
export function Today() {
	const { done, today, finished } = useProgress();
	const items = itemsOf(today);
	const ticked = items.filter((item) => done[item.key]).length;
	const part = partOf(today);
	return (
		<section
			aria-labelledby="today-title"
			className="rounded-xl border-2 border-ink bg-sheet px-5 py-5 sm:px-7"
		>
			<div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3">
				<div>
					<h2 id="today-title" className="font-bold text-2xl sm:text-3xl">
						<span className="mark">Today</span> Day {today.day}: {today.title}
					</h2>
					<p className="mt-2 text-ink-soft">
						{part && `${part.topic}, part ${part.part} of ${part.of}. `}
						{ticked} of {items.length} checks done, about {today.minutes}{" "}
						minutes in total.
					</p>
				</div>
				<Link
					to="/day/$day"
					params={{ day: String(today.day) }}
					className={buttonClass("solid", "px-6")}
				>
					{finished === 0 && ticked === 0 ? "Start" : "Continue"}
					<ArrowRight aria-hidden size={18} />
				</Link>
			</div>
			<ul className="mt-3 grid gap-x-10 lg:grid-cols-2">
				{items.map((item) => (
					<li key={item.key} className="border-rule border-t">
						<label className="flex h-full cursor-pointer items-start gap-3 py-2.5">
							<input
								type="checkbox"
								className="mt-0.5 size-5.5 shrink-0 accent-tick"
								checked={Boolean(done[item.key])}
								onChange={() => tick(item.key, !done[item.key])}
							/>
							<span className="min-w-0 [overflow-wrap:anywhere]">
								<strong>{names[item.kind]}: </strong>
								<ItemText item={item} short />
							</span>
						</label>
					</li>
				))}
			</ul>
		</section>
	);
}
