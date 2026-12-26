import { useEffect, useState } from "react";
import { createFlagStore } from "#/lib/flagStore";
import { useProgress } from "#/lib/progress";

const store = createFlagStore("dontstudy.pace.v1");
const paces = [
	{ days: 3, label: "3 days a week" },
	{ days: 5, label: "5 days a week" },
	{ days: 7, label: "Every day" },
	{ days: 14, label: "2 plan days a day" },
];
const NORMAL = 5;

/** The finish date for a pace that the reader can really keep. */
export function Pace() {
	const saved = store.useFlags();
	const pace = paces.find((item) => saved[item.days])?.days ?? NORMAL;
	const { daysLeft, minutesLeft } = useProgress();
	// The server does not know the reader's date.
	const [now, setNow] = useState<number>();
	useEffect(() => setNow(Date.now()), []);
	const weeks = daysLeft / pace;
	const finish =
		now === undefined
			? null
			: new Date(now + weeks * 7 * 86_400_000).toLocaleDateString("en-IN", {
					day: "numeric",
					month: "long",
					year: "numeric",
				});

	function choose(next: number) {
		for (const item of paces) store.set(String(item.days), item.days === next);
	}

	return (
		<div>
			<label className="flex flex-wrap items-center gap-x-4 gap-y-1 font-semibold">
				My pace
				<select
					value={pace}
					onChange={(event) => choose(Number(event.target.value))}
					className="min-h-11 rounded-lg border-2 border-track bg-sheet px-3 font-normal"
				>
					{paces.map((item) => (
						<option key={item.days} value={item.days}>
							{item.label}
						</option>
					))}
				</select>
			</label>
			<p aria-live="polite" className="mt-2 min-h-14 max-w-[46ch]">
				{daysLeft === 0 ? (
					"All days are done."
				) : (
					<>
						About {Math.round(minutesLeft / 60)} hours left.{" "}
						{finish && (
							<>
								At this pace you finish on <strong>{finish}</strong>.
							</>
						)}
					</>
				)}
			</p>
		</div>
	);
}
