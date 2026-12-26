import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Doodle } from "#/components/play/Doodle";
import { buttonClass } from "#/components/ui/Button";
import { conceptBySlug } from "#/content/concepts";
import { labMeta } from "#/features/labs/meta";
import { type Item, tick } from "#/lib/progress";

/** One thing to tick. The checkbox and its text are one label, links stay beside it. */
export function CheckRow({ item, checked }: { item: Item; checked: boolean }) {
	return (
		<li className="border-rule border-b">
			<div className="flex flex-wrap items-center gap-x-5 sm:flex-nowrap">
				<label className="flex min-w-0 flex-1 cursor-pointer items-start gap-4 py-3.5 text-lg hover:bg-sheet">
					<input
						type="checkbox"
						className="mt-0.5 size-6 shrink-0 accent-tick"
						checked={checked}
						onChange={() => tick(item.key, !checked)}
					/>
					<span className="min-w-0 max-w-[62ch] [overflow-wrap:anywhere]">
						<ItemText item={item} />
					</span>
				</label>
				<ItemLink item={item} />
			</div>
			{item.kind === "explain" && (
				<details className="group -mt-2 pb-3 pl-10">
					<summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-pen underline decoration-2 underline-offset-4">
						<span className="group-open:hidden">Show the answer</span>
						<span className="hidden group-open:inline">Hide the answer</span>
					</summary>
					<p className="mt-1 max-w-[56ch] font-hand text-2xl leading-snug">
						{item.answer}
					</p>
				</details>
			)}
		</li>
	);
}

/** The text of a check. `short` leaves out the explanation, for the list on the plan page. */
export function ItemText({
	item,
	short = false,
}: {
	item: Item;
	short?: boolean;
}) {
	if (item.kind === "build")
		return <span className="penline">{item.text}</span>;
	if (item.kind === "explain")
		return <span className="penline">{item.question}</span>;
	const toy = labMeta.find((meta) => "toy" in item && meta.slug === item.toy);
	const [title, text] =
		item.kind === "learn"
			? [conceptBySlug[item.concept].title, conceptBySlug[item.concept].short]
			: [toy?.title, toy?.question];
	return (
		<>
			<span className={short ? "penline" : "penline font-bold"}>{title}</span>
			{!short && <span className="block text-base text-ink-soft">{text}</span>}
		</>
	);
}

function ItemLink({ item }: { item: Item }) {
	if (item.kind === "learn")
		return (
			<Link
				to="/concepts/$slug"
				params={{ slug: item.concept }}
				className={buttonClass("quiet", "ml-10 shrink-0 sm:ml-0")}
			>
				Read
				<span className="sr-only">: {conceptBySlug[item.concept].title}</span>
				<ArrowRight aria-hidden size={18} />
			</Link>
		);
	if (item.kind === "play")
		return (
			<Link
				to="/labs/$slug"
				params={{ slug: item.toy }}
				className={buttonClass("quiet", "ml-10 shrink-0 sm:ml-0")}
			>
				<Doodle slug={item.toy} className="size-9" />
				Play
				<span className="sr-only">
					: {labMeta.find((meta) => meta.slug === item.toy)?.title}
				</span>
				<ArrowRight aria-hidden size={18} />
			</Link>
		);
	return null;
}
