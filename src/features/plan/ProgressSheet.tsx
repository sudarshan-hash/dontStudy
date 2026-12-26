import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { days } from "#/content/plan";
import { cx } from "#/lib/cx";
import { isDayDone, itemsOf, openItems, useProgress } from "#/lib/progress";

/** One box for each day, one row for each week. A box fills up while the day gets done. */
export function ProgressSheet() {
	const { done, today, finished } = useProgress();
	return (
		<div>
			<p aria-live="polite" className="font-semibold text-lg">
				{finished} of {days.length} days done
			</p>
			<ol className="mt-2 grid grid-cols-7 gap-1.5">
				{days.map((day) => {
					const complete = isDayDone(done, day);
					const current = day.day === today.day && !complete;
					const share = 1 - openItems(done, day).length / itemsOf(day).length;
					return (
						<li key={day.day}>
							<Link
								to="/day/$day"
								params={{ day: String(day.day) }}
								aria-label={`Day ${day.day}: ${day.title}${complete ? ", done" : current ? ", today" : share > 0 ? ", started" : ""}`}
								className={cx(
									"relative grid h-11 w-full place-items-center overflow-hidden rounded-lg border-2 font-semibold tabular-nums",
									complete && "border-tick bg-sheet text-tick",
									current && "border-on-hi bg-hi text-on-hi",
									!complete &&
										!current &&
										"border-rule bg-sheet text-ink-soft hover:border-pen hover:text-pen",
								)}
							>
								{complete ? (
									<Check aria-hidden size={22} strokeWidth={3} />
								) : (
									day.day
								)}
								{share > 0 && !complete && (
									<span
										aria-hidden
										className="absolute bottom-0 left-0 h-1.5 bg-tick"
										style={{ width: `${share * 100}%` }}
									/>
								)}
							</Link>
						</li>
					);
				})}
			</ol>
		</div>
	);
}
