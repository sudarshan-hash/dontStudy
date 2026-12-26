/** Physics for the stickers in the hero. Loaded only on wide screens with a mouse. */
import Matter from "matter-js";

const { Bodies, Body, Composite, Constraint, Engine } = Matter;
const STEP = 1000 / 60;
const WALL = 400;

/**
 * Lets every [data-sticker] in the area fall. The stickers keep their place in the layout and are
 * only moved with transform. Returns a function that puts everything back.
 */
export function startPile(area: HTMLElement) {
	const width = area.clientWidth;
	const height = area.clientHeight;
	const frame = area.getBoundingClientRect();
	const engine = Engine.create();
	const stickers = [
		...area.querySelectorAll<HTMLElement>("[data-sticker]"),
	].map((element, index) => {
		const rect = element.getBoundingClientRect();
		const home = {
			x: rect.left - frame.left + rect.width / 2,
			y: rect.top - frame.top + rect.height / 2,
		};
		const body = Bodies.rectangle(home.x, home.y, rect.width, rect.height, {
			chamfer: { radius: 9 },
			restitution: 0.3,
			friction: 0.4,
			frictionAir: 0.015,
		});
		Body.setAngularVelocity(body, index % 2 ? 0.035 : -0.03);
		return { element, home, body };
	});
	const wall = (x: number, y: number, w: number, h: number) =>
		Bodies.rectangle(x, y, w, h, { isStatic: true, friction: 0.6 });
	Composite.add(engine.world, [
		...stickers.map((sticker) => sticker.body),
		wall(width / 2, height + WALL / 2, width + WALL * 2, WALL),
		wall(width / 2, -WALL * 1.5, width + WALL * 2, WALL),
		wall(-WALL / 2, 0, WALL, height * 6),
		wall(width + WALL / 2, 0, WALL, height * 6),
	]);

	let request = 0;
	let last = 0;
	let waiting = 0;
	let calm = 0;
	let visible = true;
	let held: Matter.Constraint | null = null;
	let dragged = false;

	function frameStep(now: number) {
		waiting += Math.min(now - (last || now), 50);
		last = now;
		while (waiting >= STEP) {
			Engine.update(engine, STEP);
			waiting -= STEP;
			calm = stickers.every(
				({ body }) => body.speed < 0.12 && body.angularSpeed < 0.003,
			)
				? calm + 1
				: 0;
		}
		for (const { element, home, body } of stickers)
			element.style.transform = `translate(${body.position.x - home.x}px, ${body.position.y - home.y}px) rotate(${body.angle}rad)`;
		// A pile that lies still costs nothing. The next touch of the mouse starts it again.
		request =
			visible && (held || calm < 45) ? requestAnimationFrame(frameStep) : 0;
	}
	function wake() {
		calm = 0;
		if (request || !visible) return;
		last = 0;
		request = requestAnimationFrame(frameStep);
	}

	const onScreen = new IntersectionObserver(([entry]) => {
		visible = entry.isIntersecting;
		if (visible) wake();
	});
	onScreen.observe(area);

	const pointIn = (event: PointerEvent) => {
		const now = area.getBoundingClientRect();
		return { x: event.clientX - now.left, y: event.clientY - now.top };
	};
	let begin = { x: 0, y: 0 };
	function grab(event: PointerEvent) {
		if (event.button !== 0 || event.pointerType === "touch") return;
		const sticker = stickers.find(({ element }) =>
			element.contains(event.target as Node),
		);
		if (!sticker) return;
		begin = pointIn(event);
		dragged = false;
		held = Constraint.create({
			pointA: begin,
			bodyB: sticker.body,
			pointB: {
				x: begin.x - sticker.body.position.x,
				y: begin.y - sticker.body.position.y,
			},
			length: 0,
			stiffness: 0.12,
			damping: 0.08,
		});
		Composite.add(engine.world, held);
		document.addEventListener("pointermove", pull);
		document.addEventListener("pointerup", release);
		document.addEventListener("pointercancel", release);
		wake();
	}
	function pull(event: PointerEvent) {
		if (!held) return;
		const point = pointIn(event);
		if (Math.hypot(point.x - begin.x, point.y - begin.y) > 6) dragged = true;
		held.pointA = point;
	}
	function release() {
		if (held) Composite.remove(engine.world, held);
		held = null;
		calm = 0;
		document.removeEventListener("pointermove", pull);
		document.removeEventListener("pointerup", release);
		document.removeEventListener("pointercancel", release);
		// The click comes right after pointerup. Later clicks must work again.
		setTimeout(() => {
			dragged = false;
		});
	}
	/** A throw must not open the lesson. */
	function stopClick(event: MouseEvent) {
		if (!dragged) return;
		event.preventDefault();
		event.stopPropagation();
	}
	area.addEventListener("pointerdown", grab);
	area.addEventListener("click", stopClick, true);
	wake();

	return () => {
		release();
		cancelAnimationFrame(request);
		onScreen.disconnect();
		area.removeEventListener("pointerdown", grab);
		area.removeEventListener("click", stopClick, true);
		Engine.clear(engine);
		for (const { element } of stickers) element.style.transform = "";
	};
}
