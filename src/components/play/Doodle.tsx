import type { LabSlug } from "#/content/types";
import { cx } from "#/lib/cx";

/** One pen line drawing for each game and lab, on a 64 x 64 grid. */
const drawings: Record<LabSlug, string> = {
	"pack-context": "M13 26h38l5 30H8z M22 26v-6a10 10 0 0 1 20 0v6 M22 38h20",
	"rag-machine":
		"M6 52h52 M10 52V28h16v24 M36 52V20h18v32 M26 40h10 M18 28v-8 M45 20v-9 M18 38h.1 M45 32h.1",
	"be-the-model":
		"M13 22h38v30H13z M32 22v-8 M29 11a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M24 32v5 M40 32v5 M24 45q8 4 16 0",
	"mix-search": "M14 10v44 M32 10v44 M50 10v44 M7 40h14 M25 22h14 M43 46h14",
	"spot-attack":
		"M32 7l21 8v16c0 13-9 21-21 26C20 52 11 44 11 31V15z M22 31l7 8 13-15",
	"pick-fix":
		"M43 10a13 13 0 0 0-16 17L9 45a7 7 0 0 0 10 10l18-18a13 13 0 0 0 17-16l-9 8-8-2-2-8z",
	judge: "M32 9v45 M20 54h24 M11 18h42 M11 18L4 35h14z M53 18l-7 17h14z",
	"draw-graph":
		"M6 12h18v14H6z M40 12h18v14H40z M23 40h18v14H23z M24 19h16 M49 26q0 21-8 21 M23 47q-8 0-8-21",
	"interview-deck":
		"M10 18l28-8 12 36-28 8z M22 26l12-4 M26 36l12-4 M50 20l6 26-14 10",
	tokens:
		"M14 15l32 25 M14 45l32-25 M46 44a6 6 0 1 0 12 0a6 6 0 1 0-12 0 M46 16a6 6 0 1 0 12 0a6 6 0 1 0-12 0",
	temperature:
		"M12 48a25 25 0 1 1 40 0 M32 34l11-13 M29 36a3 3 0 1 0 6 0a3 3 0 1 0-6 0 M13 33h4 M47 33h4 M32 13v4",
	"context-window": "M8 11h48v42H8z M8 21h48 M17 31h22 M17 41h30",
	chunking:
		"M14 7h36v50H14z M22 17h20 M22 26h20 M7 36h7 M20 36h7 M33 36h7 M46 36h12 M22 47h20",
	retrieval:
		"M10 27a17 17 0 1 0 34 0a17 17 0 1 0-34 0 M39 40l16 16 M21 24h.1 M30 33h.1 M33 21h.1",
	"agent-loop": "M50 25A20 20 0 1 0 52 37 M51 10v15H36",
};

export function Doodle({
	slug,
	className,
}: {
	slug: LabSlug;
	className?: string;
}) {
	return (
		<svg
			viewBox="0 0 64 64"
			aria-hidden="true"
			fill="none"
			stroke="currentColor"
			strokeWidth="4"
			strokeLinecap="round"
			strokeLinejoin="round"
			className={cx("shrink-0", className)}
		>
			{drawings[slug].split(/ (?=M)/).map((line) => (
				<path key={line} d={line} />
			))}
		</svg>
	);
}
