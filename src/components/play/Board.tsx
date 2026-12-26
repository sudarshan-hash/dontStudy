import {
	type CSSProperties,
	createContext,
	type ReactNode,
	type PointerEvent as ReactPointerEvent,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";
import { cx } from "#/lib/cx";
import { gsap, motionDuration } from "#/lib/gsap";
import { useFlip } from "./useFlip";

type BoardApi = {
	selected: string | null;
	over: string | null;
	start: (event: ReactPointerEvent<HTMLElement>, card: string) => void;
	press: (card: string) => void;
	place: (zone: string) => void;
};

const BoardContext = createContext<BoardApi | null>(null);

function useBoard() {
	const board = useContext(BoardContext);
	if (!board) throw new Error("Card and Zone must be inside a Board");
	return board;
}

const DRAG_START = 5;
/** Distance in pixels from the screen edge where the page starts to scroll. The top includes the header. */
const EDGE = { top: 120, bottom: 70 };

const zoneTones = {
	open: "border-track border-dashed bg-sheet/50",
	solid: "border-ink bg-sheet",
	good: "border-tick bg-sheet",
	bad: "border-red bg-sheet",
};

/**
 * Moves cards between zones. Mouse and pen drag. Touch and keyboard use two steps: choose a card, then a
 * place. Touch never drags, so a finger can always scroll the page.
 */
export function Board({
	onPlace,
	children,
	className,
}: {
	onPlace: (card: string, zone: string) => void;
	children: ReactNode;
	className?: string;
}) {
	const root = useRef<HTMLDivElement>(null);
	const [selected, setSelected] = useState<string | null>(null);
	const [over, setOver] = useState<string | null>(null);
	const [message, setMessage] = useState("");
	const [places, setPlaces] = useState<{ id: string; label: string }[]>([]);
	const refocus = useRef<string | null>(null);
	const dragged = useRef(false);
	const stopListening = useRef<(() => void) | null>(null);
	const latest = useRef(onPlace);
	const remember = useFlip(root);

	useEffect(() => {
		latest.current = onPlace;
	});
	useEffect(() => () => stopListening.current?.(), []);
	// A moved card is a new element, so keyboard focus has to follow it.
	useEffect(() => {
		if (!refocus.current || !root.current) return;
		const card = root.current.querySelector<HTMLElement>(
			`[data-flip-id="${refocus.current}"]`,
		);
		refocus.current = null;
		(card ?? root.current).focus({ preventScroll: true });
	});

	function find(name: "zone" | "flip-id", id: string) {
		return root.current?.querySelector<HTMLElement>(`[data-${name}="${id}"]`);
	}

	function finish(card: string, zone: string) {
		setMessage(
			`${find("flip-id", card)?.dataset.name ?? "Card"} moved to ${find("zone", zone)?.dataset.label}.`,
		);
		remember();
		setSelected(null);
		setOver(null);
		latest.current(card, zone);
	}

	function press(card: string) {
		if (dragged.current) return;
		const zones = root.current?.querySelectorAll<HTMLElement>("[data-zone]");
		setPlaces(
			[...(zones ?? [])]
				.filter((zone) => !zone.contains(find("flip-id", card) ?? null))
				.map((zone) => ({
					id: zone.dataset.zone ?? "",
					label: zone.dataset.label ?? "",
				})),
		);
		setSelected((current) => (current === card ? null : card));
	}

	function place(zone: string) {
		if (!selected) return;
		refocus.current = selected;
		finish(selected, zone);
	}

	function zoneAt(x: number, y: number) {
		const zone = document
			.elementFromPoint(x, y)
			?.closest<HTMLElement>("[data-zone]");
		return zone && root.current?.contains(zone)
			? (zone.dataset.zone ?? null)
			: null;
	}

	function start(event: ReactPointerEvent<HTMLElement>, id: string) {
		if (event.button !== 0 || event.pointerType === "touch") return;
		const card = event.currentTarget;
		const from = {
			x: event.clientX,
			y: event.clientY,
			scroll: window.scrollY,
		};
		const mouse = { x: from.x, y: from.y };
		const tilts = motionDuration(1) > 0;
		let zone: string | null = null;

		const follow = () => {
			gsap.set(card, {
				x: mouse.x - from.x,
				y: mouse.y - from.y + window.scrollY - from.scroll,
			});
			const next = zoneAt(mouse.x, mouse.y);
			if (next !== zone) {
				zone = next;
				setOver(next);
			}
		};
		// Near the top or bottom of the screen the page scrolls, so every zone can be reached.
		const scrollAtEdge = () => {
			const above = EDGE.top - mouse.y;
			const below = mouse.y - (window.innerHeight - EDGE.bottom);
			const speed = above > 0 ? -above : below > 0 ? below : 0;
			if (speed === 0) return;
			window.scrollBy({ top: speed / 5, behavior: "instant" });
			follow();
		};
		const move = (next: PointerEvent) => {
			const step = next.clientX - mouse.x;
			mouse.x = next.clientX;
			mouse.y = next.clientY;
			if (!dragged.current) {
				if (Math.hypot(mouse.x - from.x, mouse.y - from.y) < DRAG_START) return;
				dragged.current = true;
				gsap.killTweensOf(card);
				gsap.set(card, { zIndex: 50, pointerEvents: "none" });
				gsap.ticker.add(scrollAtEdge);
				document.body.style.cursor = "grabbing";
				setSelected(null);
			}
			follow();
			if (tilts)
				gsap.to(card, {
					rotation: gsap.utils.clamp(-12, 12, step * 1.6),
					duration: 0.25,
					overwrite: "auto",
				});
		};
		const end = (last: PointerEvent) => {
			stopListening.current?.();
			if (!dragged.current) return;
			// The click that follows a drag must not select the card.
			setTimeout(() => {
				dragged.current = false;
			});
			const target =
				last.type === "pointerup" ? zoneAt(last.clientX, last.clientY) : null;
			if (target) {
				finish(id, target);
				gsap.set(card, { clearProps: "pointerEvents" });
				return;
			}
			setOver(null);
			gsap.killTweensOf(card);
			gsap.to(card, {
				x: 0,
				y: 0,
				rotation: 0,
				duration: motionDuration(0.5),
				ease: "back.out(1.6)",
				clearProps: "transform,zIndex,pointerEvents",
			});
		};
		stopListening.current = () => {
			document.removeEventListener("pointermove", move);
			document.removeEventListener("pointerup", end);
			document.removeEventListener("pointercancel", end);
			gsap.ticker.remove(scrollAtEdge);
			document.body.style.cursor = "";
			stopListening.current = null;
		};
		document.addEventListener("pointermove", move);
		document.addEventListener("pointerup", end);
		document.addEventListener("pointercancel", end);
	}

	return (
		<BoardContext
			value={{
				selected,
				over,
				start,
				press,
				place,
			}}
		>
			<div
				ref={root}
				tabIndex={-1}
				className={cx("relative focus:outline-none", className)}
			>
				{children}
				{selected && (
					<fieldset className="sticky bottom-[calc(0.75rem+var(--tabbar))] z-30 rounded-xl border-2 border-on-hi bg-hi px-3 pt-1 pb-3 text-on-hi lg:hidden">
						<legend className="sr-only">Where should the card go?</legend>
						<p className="font-semibold">Put it in:</p>
						<div className="mt-1 flex flex-wrap gap-2">
							{places.map((zone) => (
								<button
									key={zone.id}
									type="button"
									onClick={() => place(zone.id)}
									className="min-h-11 rounded-lg border-2 border-on-hi px-4 font-semibold"
								>
									{zone.label}
								</button>
							))}
						</div>
					</fieldset>
				)}
				<p aria-live="polite" className="sr-only">
					{message}
				</p>
			</div>
		</BoardContext>
	);
}

export function Card({
	id,
	name,
	children,
	className,
	style,
}: {
	id: string;
	/** Short name for screen reader messages. */
	name: string;
	children: ReactNode;
	className?: string;
	style?: CSSProperties;
}) {
	const { selected, start, press } = useBoard();
	return (
		<button
			type="button"
			data-flip-id={id}
			data-name={name}
			style={style}
			aria-pressed={selected === id}
			onPointerDown={(event) => start(event, id)}
			onClick={() => press(id)}
			className={cx(
				"relative min-h-11 cursor-grab select-none rounded-lg border-2 px-4 py-2.5 text-left leading-snug active:cursor-grabbing",
				selected === id
					? "border-on-hi bg-hi text-on-hi"
					: "border-ink bg-sheet text-ink hover:bg-hi hover:text-on-hi",
				className,
			)}
		>
			{children}
		</button>
	);
}

export function Zone({
	id,
	label,
	holds = [],
	tone = "open",
	className,
	children,
}: {
	id: string;
	/** A short name, such as "Bag". Shown on the phone buttons and read by screen readers. */
	label: string;
	/** Cards already in this zone. They don't get a "Put it here" button. */
	holds?: readonly string[];
	tone?: keyof typeof zoneTones;
	className?: string;
	children?: ReactNode;
}) {
	const { selected, over, place } = useBoard();
	return (
		<div
			data-zone={id}
			data-label={label}
			className={cx(
				"relative rounded-xl border-2 transition-colors duration-150",
				over === id ? "border-pen bg-hi/35" : zoneTones[tone],
				className,
			)}
		>
			{children}
			{selected && !holds.includes(selected) && (
				<button
					type="button"
					onClick={() => place(id)}
					className="absolute inset-0 z-20 grid min-h-11 place-items-center rounded-xl bg-pen/20 font-semibold hover:bg-pen/35"
				>
					<span className="mark">
						Put it here<span className="sr-only">: {label}</span>
					</span>
				</button>
			)}
		</div>
	);
}
