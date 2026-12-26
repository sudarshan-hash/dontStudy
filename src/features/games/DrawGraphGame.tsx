import { X } from "lucide-react";
import {
	type PointerEvent as ReactPointerEvent,
	useEffect,
	useRef,
	useState,
} from "react";
import { shake } from "#/components/play/burst";
import { StreamText } from "#/components/play/StreamText";
import { Button } from "#/components/ui/Button";
import { CodeBlock } from "#/components/ui/CodeBlock";
import { cx } from "#/lib/cx";
import { gsap, motionDuration, useGSAP } from "#/lib/gsap";
import {
	type Edge,
	levels,
	type NodeId,
	toCode,
	type Walk,
	walk,
} from "./drawGraph";
import { Conclusion, Goal, LabFrame, Live, Verdict, win } from "./parts";

type Point = { x: number; y: number };

/** Places in the box, in percent. */
const spots: Record<NodeId, Point> = {
	START: { x: 13, y: 30 },
	model: { x: 48, y: 30 },
	tools: { x: 85, y: 30 },
	person: { x: 85, y: 84 },
	END: { x: 48, y: 84 },
};
const labels: Record<NodeId, { name: string; text: string }> = {
	START: { name: "START", text: "a message comes" },
	model: { name: "model", text: "decides" },
	tools: { name: "tools", text: "orders, refunds" },
	person: { name: "person", text: "says yes or no" },
	END: { name: "END", text: "the reply" },
};
const idOf = (edge: Edge) => `${edge.from}-${edge.to}`;

export default function DrawGraphGame() {
	const [levelIndex, setLevelIndex] = useState(0);
	const [edges, setEdges] = useState<Edge[]>([]);
	const [from, setFrom] = useState<NodeId | null>(null);
	const [mouse, setMouse] = useState<Point | null>(null);
	const [size, setSize] = useState({ w: 760, h: 420 });
	const [note, setNote] = useState("");
	const [running, setRunning] = useState(false);
	const [result, setResult] = useState<
		(Walk & { text: string; reply: string }) | null
	>(null);
	const box = useRef<HTMLDivElement>(null);
	const ball = useRef<HTMLSpanElement>(null);
	const ride = useRef<gsap.core.Timeline | null>(null);
	const stopDrag = useRef<(() => void) | null>(null);
	const dragged = useRef(false);
	const { contextSafe } = useGSAP({ scope: box });
	const level = levels[levelIndex];
	const solved = result !== null && !result.problem;

	useEffect(() => {
		const element = box.current;
		if (!element) return;
		const watch = new ResizeObserver(() =>
			setSize({ w: element.clientWidth, h: element.clientHeight }),
		);
		watch.observe(element);
		return () => {
			watch.disconnect();
			stopDrag.current?.();
		};
	}, []);

	function reset() {
		ride.current?.kill();
		gsap.set(ball.current, { autoAlpha: 0 });
		setRunning(false);
		setResult(null);
	}

	function toggle(edge: Edge) {
		setFrom(null);
		if (edge.from === edge.to) return;
		if (edge.to === "START") return setNote("No arrow can go into START.");
		if (edge.from === "END") return setNote("No arrow can leave END.");
		reset();
		const exists = edges.some((item) => idOf(item) === idOf(edge));
		setNote(
			`${exists ? "Removed" : "Added"} the arrow from ${edge.from} to ${edge.to}.`,
		);
		setEdges(
			exists
				? edges.filter((item) => idOf(item) !== idOf(edge))
				: [...edges, edge],
		);
	}

	/** Mouse and pen pull a line. Touch and keyboard choose two boxes. */
	function startLine(event: ReactPointerEvent, node: NodeId) {
		if (event.button !== 0 || event.pointerType === "touch") return;
		const area = box.current?.getBoundingClientRect();
		if (!area) return;
		const begin = { x: event.clientX, y: event.clientY };
		const move = (next: PointerEvent) => {
			if (
				Math.hypot(next.clientX - begin.x, next.clientY - begin.y) < 6 &&
				!dragged.current
			)
				return;
			dragged.current = true;
			const now = box.current?.getBoundingClientRect() ?? area;
			setFrom(node);
			setMouse({ x: next.clientX - now.left, y: next.clientY - now.top });
		};
		const end = (last: PointerEvent) => {
			stopDrag.current?.();
			if (!dragged.current) return;
			setTimeout(() => {
				dragged.current = false;
			});
			setMouse(null);
			const target = document
				.elementFromPoint(last.clientX, last.clientY)
				?.closest<HTMLElement>("[data-node]")?.dataset.node as
				| NodeId
				| undefined;
			if (last.type === "pointerup" && target)
				toggle({ from: node, to: target });
			else setFrom(null);
		};
		stopDrag.current = () => {
			document.removeEventListener("pointermove", move);
			document.removeEventListener("pointerup", end);
			document.removeEventListener("pointercancel", end);
			stopDrag.current = null;
		};
		document.addEventListener("pointermove", move);
		document.addEventListener("pointerup", end);
		document.addEventListener("pointercancel", end);
	}

	function press(node: NodeId) {
		if (dragged.current) return;
		if (from) toggle({ from, to: node });
		else setFrom(node);
	}

	const run = contextSafe(() => {
		reset();
		setFrom(null);
		setNote("");
		setRunning(true);
		const timeline = gsap.timeline();
		ride.current = timeline;
		const step = motionDuration(0.6);
		for (const request of level.requests) {
			const trip = walk(edges, request);
			timeline.set(ball.current, { ...at(spots.START, size), autoAlpha: 1 });
			trip.path.slice(1).forEach((node, index) => {
				const line = box.current?.querySelector<SVGPathElement>(
					`[data-edge="${trip.path[index]}-${node}"]`,
				);
				if (!line) return;
				const progress = { t: 0 };
				const length = line.getTotalLength();
				timeline.to(progress, {
					t: 1,
					duration: step,
					ease: "power1.inOut",
					onUpdate: () => {
						const point = line.getPointAtLength(progress.t * length);
						gsap.set(ball.current, { x: point.x, y: point.y });
					},
				});
			});
			const done = { ...trip, text: request.text, reply: request.reply };
			if (trip.problem || request === level.requests.at(-1)) {
				timeline.to(ball.current, {
					autoAlpha: 0,
					duration: motionDuration(0.2),
				});
				timeline.call(() => {
					setRunning(false);
					setResult(done);
					if (trip.problem) shake(box.current);
					else if (levelIndex === levels.length - 1)
						win("draw-graph", box.current);
				});
				break;
			}
			timeline.to(
				ball.current,
				{ autoAlpha: 0, duration: motionDuration(0.2) },
				`+=${motionDuration(0.2)}`,
			);
		}
	});

	return (
		<LabFrame>
			<Goal drag={false}>
				{levelIndex === 0
					? "Draw the way of a message through an agent. The model can ask for a tool, and it must read the result before it answers."
					: "Now the agent can pay refunds. Normal questions go straight to the tools, but a refund must wait for a person."}
			</Goal>
			<p className="-mt-5 text-ink-soft">
				Pull a line from one box to another with your mouse. You can also click
				two boxes. Do it again to remove the arrow.
			</p>
			<div className="grid @4xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] items-start gap-8">
				<div className="min-w-0">
					<div
						ref={box}
						className="relative h-[21rem] @xl:h-[clamp(18rem,50svh,25rem)] rounded-xl border border-rule bg-sheet"
					>
						<svg
							aria-hidden="true"
							className="absolute inset-0 size-full overflow-visible"
						>
							<defs>
								<marker
									id="arrow"
									viewBox="0 0 10 10"
									refX="8"
									refY="5"
									markerWidth="5"
									markerHeight="5"
									orient="auto"
								>
									<path d="M0 0 10 5 0 10z" className="fill-pen" />
								</marker>
							</defs>
							{edges.map((edge) => (
								<path
									key={idOf(edge)}
									data-edge={idOf(edge)}
									d={curve(edge, size)}
									fill="none"
									strokeWidth="4"
									className="stroke-pen"
									markerEnd="url(#arrow)"
								/>
							))}
							{from && mouse && (
								<line
									x1={at(spots[from], size).x}
									y1={at(spots[from], size).y}
									x2={mouse.x}
									y2={mouse.y}
									strokeWidth="4"
									strokeDasharray="8 8"
									strokeLinecap="round"
									className="pointer-events-none stroke-red"
								/>
							)}
						</svg>
						{level.nodes.map((node) => (
							<button
								key={node}
								type="button"
								data-node={node}
								aria-pressed={from === node}
								onPointerDown={(event) => startLine(event, node)}
								onClick={() => press(node)}
								className={cx(
									"-translate-1/2 absolute grid min-h-14 w-[4.3rem] cursor-crosshair select-none content-center rounded-lg border-2 px-1 text-center leading-tight @xl:w-32",
									from === node
										? "border-on-hi bg-hi text-on-hi"
										: "border-ink bg-paper hover:bg-hi hover:text-on-hi",
								)}
								style={{ left: `${spots[node].x}%`, top: `${spots[node].y}%` }}
							>
								<span className="font-bold font-mono">{labels[node].name}</span>
								<span className="hidden text-sm @xl:block">
									{labels[node].text}
								</span>
								<span className="sr-only">
									{from && from !== node
										? `, end the arrow from ${from} here`
										: ", start an arrow here"}
								</span>
							</button>
						))}
						<span
							ref={ball}
							aria-hidden
							className="pointer-events-none invisible absolute -top-3.5 -left-3.5 z-10 size-7 rounded-full border-4 border-on-hi bg-hi"
						/>
					</div>
					<div className="mt-4 flex flex-wrap items-center gap-4">
						<Button disabled={running || edges.length === 0} onClick={run}>
							{running ? "Running" : "Send a message"}
						</Button>
						<p aria-live="polite" className="text-ink-soft">
							{from && !mouse
								? `Now choose where the arrow from ${from} goes.`
								: note}
						</p>
					</div>
					{edges.length > 0 && (
						<ul aria-label="Your arrows" className="mt-4 flex flex-wrap gap-2">
							{edges.map((edge) => (
								<li key={idOf(edge)}>
									<button
										type="button"
										aria-label={`Remove the arrow from ${edge.from} to ${edge.to}`}
										onClick={() => toggle(edge)}
										className="flex min-h-11 items-center gap-2 rounded-lg border-2 border-track px-3 font-mono text-sm hover:border-ink"
									>
										{edge.from} to {edge.to}
										<X aria-hidden size={16} />
									</button>
								</li>
							))}
						</ul>
					)}
				</div>
				<div className="min-w-0">
					<h2 className="mb-3 font-bold text-2xl">You are writing this code</h2>
					<CodeBlock
						title="agent.py"
						lang="python"
						code={toCode(level.nodes, edges)}
						tested
						note="Both finished drawings were run with langgraph 1.3.6."
					/>
				</div>
			</div>
			<Live>
				{result && (
					<Verdict
						good={!result.problem}
						title={
							result.problem
								? `"${result.text}" got stuck.`
								: levelIndex === 0
									? "It works. This is a real agent."
									: "It works. Safe questions are fast, and a refund needs a yes."
						}
					>
						{result.problem ? (
							<p>{result.problem}</p>
						) : (
							<StreamText
								text={result.reply}
								className="font-hand text-2xl text-pen leading-snug"
							/>
						)}
						{solved && levelIndex === 0 && (
							<Button
								onClick={() => {
									setLevelIndex(1);
									setResult(null);
									setNote("A new box: person.");
								}}
							>
								Next: ask a person first
							</Button>
						)}
					</Verdict>
				)}
			</Live>
			<Conclusion>
				<p>
					This is all of LangGraph: boxes are Python functions, arrows say what
					comes next, and one function chooses when there are two ways.
				</p>
				<p>
					While the graph waits for the person, its state is saved. You can
					restart the server and it still continues.
				</p>
			</Conclusion>
		</LabFrame>
	);
}

function at(spot: Point, size: { w: number; h: number }): Point {
	return { x: (spot.x / 100) * size.w, y: (spot.y / 100) * size.h };
}

/** A slightly bent line between two boxes, so two opposite arrows do not cover each other. */
function curve(edge: Edge, size: { w: number; h: number }) {
	const a = at(spots[edge.from], size);
	const b = at(spots[edge.to], size);
	const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
	const bend = Math.min(44, length * 0.24);
	const middle = {
		x: (a.x + b.x) / 2 + ((b.y - a.y) / length) * bend,
		y: (a.y + b.y) / 2 - ((b.x - a.x) / length) * bend,
	};
	const box = size.w > 560 ? { w: 68, h: 32 } : { w: 38, h: 32 };
	const start = edgeOfBox(a, middle, box, 2);
	const end = edgeOfBox(b, middle, box, 6);
	return `M${start.x} ${start.y}Q${middle.x} ${middle.y} ${end.x} ${end.y}`;
}

/** The point where a line from the middle of a box leaves the box. */
function edgeOfBox(
	center: Point,
	target: Point,
	box: { w: number; h: number },
	gap: number,
): Point {
	const x = target.x - center.x;
	const y = target.y - center.y;
	const scale = Math.min(
		(box.w + gap) / Math.max(Math.abs(x), 0.01),
		(box.h + gap) / Math.max(Math.abs(y), 0.01),
	);
	return { x: center.x + x * scale, y: center.y + y * scale };
}
