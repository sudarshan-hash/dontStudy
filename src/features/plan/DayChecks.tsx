import type { Day } from "#/content/types";
import { cx } from "#/lib/cx";
import type { Flags } from "#/lib/flagStore";
import { itemsOf } from "#/lib/progress";

/** One small box for each check of a day. Say the number in text beside it. */
export function DayChecks({
	day,
	done,
	large = false,
}: {
	day: Day;
	done: Flags;
	large?: boolean;
}) {
	return (
		<span
			aria-hidden
			className={cx("inline-flex flex-wrap", large ? "gap-1.5" : "gap-1")}
		>
			{itemsOf(day).map((item) => (
				<span
					key={item.key}
					className={cx(
						"rounded-sm border-2 transition-colors duration-200",
						large ? "size-6" : "size-4",
						done[item.key] ? "border-tick bg-tick" : "border-track",
					)}
				/>
			))}
		</span>
	);
}
