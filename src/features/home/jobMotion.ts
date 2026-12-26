/** Everything that moves in the job chart. React decides what is active, this file only animates it. */
import { gsap, motionDuration } from "#/lib/gsap";

/** A place in the chart. `col` is null when the pointer is on a skill name, not on a dot. */
export type Spot = { row: number; col: number | null };

const GAP = 4;
const EDGE = 8;

export function createJobMotion(root: HTMLElement, bar: HTMLElement | null) {
	const part = (name: string) =>
		root.querySelector<HTMLElement>(`[data-part="${name}"]`) as HTMLElement;
	const card = part("card");
	const disc = part("disc");
	const band = part("band");
	const shown = new Set<HTMLElement>();
	let swollen: Element[] = [];
	let wave: Element[] = [];
	let waiting: gsap.core.Tween | undefined;

	const rowAt = (row: number) => root.querySelectorAll("tbody tr")[row];
	const cellsIn = (row: number) => [
		...(rowAt(row)?.querySelectorAll<HTMLElement>("[data-job]") ?? []),
	];
	const dotOf = (cell: Element) => cell.firstElementChild as Element;

	/** Glide when it is already visible, else appear in the right place. */
	function put(el: HTMLElement, x: number, y: number, from: number) {
		if (shown.has(el)) {
			gsap.to(el, {
				x,
				y,
				scale: 1,
				autoAlpha: 1,
				duration: motionDuration(0.17),
				overwrite: true,
			});
			return;
		}
		shown.add(el);
		gsap.killTweensOf(el);
		gsap.set(el, { x, y });
		gsap.fromTo(
			el,
			{ scale: motionDuration(1) ? from : 1, autoAlpha: 0 },
			{
				scale: 1,
				autoAlpha: 1,
				duration: motionDuration(0.22),
				ease: "back.out(2)",
			},
		);
	}

	function hide(el: HTMLElement) {
		if (!shown.delete(el)) return;
		gsap.to(el, {
			autoAlpha: 0,
			duration: motionDuration(0.12),
			overwrite: true,
		});
	}

	/** The card sits next to the column and above or below the row, so it hides neither. */
	function placeCard(cell: DOMRect, strip: Element, home: DOMRect) {
		const width = card.offsetWidth;
		const height = card.offsetHeight;
		const screen = document.documentElement.clientWidth;
		const header = document.querySelector("header")?.getBoundingClientRect();
		const roof = Math.max(
			header?.bottom ?? 0,
			bar?.getBoundingClientRect().bottom ?? 0,
			0,
		);
		const fitsAbove = cell.top - height >= roof + GAP;
		// The body keeps free space for the tab bar on phones.
		const tabbar = Number.parseFloat(
			getComputedStyle(document.body).paddingBottom,
		);
		const fitsBelow =
			cell.bottom + height <= window.innerHeight - tabbar - EDGE;
		// On a phone the skill name is above its dots, so the card goes below them.
		const stacked = cell.height < 40;
		const up = stacked ? !fitsBelow : fitsAbove || !fitsBelow;
		// Stay over the dots if possible, so the skill names and the counts stay readable.
		const dots = strip.getBoundingClientRect();
		const right =
			cell.right + GAP + width <= dots.right ||
			(cell.left - GAP - width < dots.left &&
				cell.right + GAP + width <= screen - EDGE);
		const wanted = right ? cell.right + GAP : cell.left - GAP - width;
		const left = Math.min(Math.max(wanted, EDGE), screen - EDGE - width);
		// The corner that touches the dot is sharp, like a speech bubble.
		card.dataset.corner = `${up ? "b" : "t"}${right ? "l" : "r"}`;
		card.style.transformOrigin = `${right ? "0%" : "100%"} ${up ? "100%" : "0%"}`;
		put(
			card,
			left - home.left,
			(up ? cell.top - height + GAP : cell.bottom - GAP) - home.top,
			0.8,
		);
	}

	/** Show the disc under the dot and the card beside it. */
	function point(spot: Spot | null) {
		const cell =
			spot && spot.col !== null ? cellsIn(spot.row)[spot.col] : undefined;
		if (!cell) {
			hide(card);
			hide(disc);
			return;
		}
		const at = cell.getBoundingClientRect();
		const home = root.getBoundingClientRect();
		placeCard(at, cell.parentElement as Element, home);
		put(
			disc,
			at.left + at.width / 2 - home.left - disc.offsetWidth / 2,
			at.top + at.height / 2 - home.top - disc.offsetHeight / 2,
			0.2,
		);
	}

	/** Dots near the pointer swell, the closest one most. */
	function swell(spot: Spot | null, clientX: number) {
		const cells =
			spot && spot.col !== null && motionDuration(1) ? cellsIn(spot.row) : [];
		const now: Element[] = [];
		if (cells.length) {
			const first = cells[0].getBoundingClientRect();
			const size = dotOf(cells[spot?.col ?? 0]).clientWidth || 1;
			const most = Math.min(0.55, Math.max(0, first.width / 17 - 1));
			cells.forEach((cell, index) => {
				const far =
					Math.abs(clientX - first.left - (index + 0.5) * first.width) /
					(first.width * 3);
				if (far >= 1) return;
				const dot = dotOf(cell);
				now.push(dot);
				const grow = most * Math.cos((far * Math.PI) / 2) ** 2;
				gsap.to(dot, {
					scale: 1 + (size > 8 ? grow : grow * 2),
					duration: 0.14,
					ease: "power2.out",
					overwrite: true,
				});
			});
		}
		calm(swollen.filter((dot) => !now.includes(dot)));
		swollen = now;
	}

	function calm(dots: Element[]) {
		if (dots.length)
			gsap.to(dots, { scale: 1, duration: 0.16, overwrite: true });
	}

	/** Dots jump one after another. It waits a moment, so a fast mouse doesn't start twenty of them. */
	function run(dots: Element[], from: number, each: number) {
		stopWave();
		if (!motionDuration(1) || !dots.length) return;
		waiting = gsap.delayedCall(0.07, () => {
			wave = dots;
			gsap.to(dots, {
				keyframes: { scale: [1, 1.5, 1] },
				duration: 0.32,
				ease: "none",
				overwrite: true,
				stagger: { each, from },
			});
		});
	}
	function stopWave() {
		waiting?.kill();
		calm(wave.filter((dot) => !swollen.includes(dot)));
		wave = [];
	}

	/** The dots of one job, starting at the row under the pointer. */
	function runColumn(col: number, spot: Spot | null) {
		const dots: Element[] = [];
		let from = 0;
		root.querySelectorAll(`[data-job="${col}"]`).forEach((cell, row) => {
			if (row === spot?.row && spot.col === col) from = dots.length;
			else if (cell.getAttribute("data-kind") !== "none")
				dots.push(dotOf(cell));
		});
		run(dots, Math.min(from, dots.length - 1), 0.03);
	}

	function runRow(row: number) {
		run(
			cellsIn(row)
				.filter((cell) => cell.dataset.kind !== "none")
				.map(dotOf),
			0,
			0.018,
		);
	}

	/** The light strip behind the active job. */
	function follow(col: number | null, glide = true) {
		const cell = col === null ? undefined : cellsIn(0)[col];
		const body = root.querySelector("tbody");
		if (!cell || !body) {
			hide(band);
			return;
		}
		const at = cell.getBoundingClientRect();
		const home = root.getBoundingClientRect();
		const rows = body.getBoundingClientRect();
		gsap.set(band, { width: at.width, height: rows.height });
		if (!glide) gsap.killTweensOf(band);
		if (!glide && shown.has(band))
			gsap.set(band, { x: at.left - home.left, y: rows.top - home.top });
		else put(band, at.left - home.left, rows.top - home.top, 1);
	}

	/** A click lands like a stamp. */
	function stamp() {
		const seconds = motionDuration(0.4);
		if (!seconds) return;
		for (const el of [disc, card])
			if (shown.has(el))
				gsap.fromTo(
					el,
					{ scale: el === disc ? 1.7 : 1.08 },
					{ scale: 1, duration: seconds, ease: "back.out(3)" },
				);
	}

	function stop() {
		waiting?.kill();
		gsap.killTweensOf([card, disc, band, ...swollen, ...wave]);
	}

	return { point, swell, stopWave, runColumn, runRow, follow, stamp, stop };
}

export type JobMotion = ReturnType<typeof createJobMotion>;
