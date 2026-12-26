import { gsap } from "#/lib/gsap";
import { chipAt, type Pose, poses } from "./scenes";

/** Where a token sits inside the blue message, so the chips come out of the words. */
const inMessage = (index: number) => ({
	x: poses.question[0].x + 14 + (index % 6) * 46,
	y: poses.question[0].y + 10 + Math.floor(index / 6) * 32,
	scale: 0.42,
});
/** The middle of the question on the map: the chips go back into it. */
const mapCentre = { x: 214, y: 218, scale: 0.4 };

/**
 * The film: one paused timeline with a label s0 to s4 where each scene is complete.
 * Between two labels the old scene leaves first, so two scenes never share the screen.
 */
export function buildFilm(root: Element) {
	const q = gsap.utils.selector(root);
	const all = (name: string) => q(`.f-${name}`);
	const pieces = all("found");
	const others = all("other");
	const place = (target: gsap.TweenTarget, pose: Pose) =>
		gsap.set(target, { scale: 1, rotation: 0, ...pose });

	// The first frame: the question is typed, nothing else has happened.
	gsap.set(q("[data-scene]:not(.f-chat)"), { autoAlpha: 0 });
	gsap.set(all("chat"), { autoAlpha: 1 });
	place(all("question"), poses.question[0]);
	all("chip").forEach((chip, i) => {
		place(chip, { ...inMessage(i), autoAlpha: 0 });
	});
	pieces.forEach((piece, i) => {
		place(piece, poses.found[i][0]);
	});
	others.forEach((piece, i) => {
		place(piece, { ...poses.others[i][0], scale: 0.6, autoAlpha: 0 });
	});
	gsap.set(all("yellow"), { autoAlpha: 0 });
	place(all("page"), { ...poses.page.full, y: 60, autoAlpha: 0 });
	place(all("rules"), { ...poses.rules.full, x: -40, autoAlpha: 0 });
	place(all("robot"), { ...poses.robot[0], x: 490, autoAlpha: 0 });
	place(all("slip"), { ...poses.slip[0], autoAlpha: 0 });

	const tl = gsap.timeline({
		paused: true,
		defaults: { duration: 0.6, ease: "power2.inOut" },
	});
	const move = (name: string, pose: Pose, at?: string | number) =>
		tl.to(all(name), { ...pose }, at);

	// Scene 1: Enter is pressed and the message is cut.
	tl.to(all("key"), { y: 6, duration: 0.14, repeat: 1, yoyo: true }, 0.35)
		.from(all("chat text:last-child"), { autoAlpha: 0, duration: 0.3 }, 0.7)
		.to(
			all("chip"),
			{
				x: (i) => chipAt(i).x,
				y: (i) => chipAt(i).y,
				scale: 1,
				ease: "back.out(1.2)",
				stagger: 0.06,
			},
			0.8,
		)
		.to(all("chip"), { autoAlpha: 1, duration: 0.15, stagger: 0.06 }, 0.8)
		.addLabel("s0");

	// Scene 2: the pieces become one point on the map. The closest documents turn yellow.
	tl.addLabel("a", "+=0.1").to(
		all("chat"),
		{ autoAlpha: 0, duration: 0.35 },
		"a",
	);
	move("question", poses.question[1], "a+=0.1");
	tl.to(all("chip"), { ...mapCentre, stagger: 0.02, duration: 0.5 }, "a")
		.to(all("chip"), { autoAlpha: 0, duration: 0.15, stagger: 0.02 }, "a+=0.38")
		.to(
			[...others, ...pieces],
			{
				scale: 1,
				autoAlpha: 1,
				duration: 0.4,
				ease: "back.out(1.6)",
				stagger: 0.05,
			},
			"a+=0.65",
		)
		.to(
			pieces,
			{ rotation: (i) => poses.found[i][1].rotation ?? 0, duration: 0.3 },
			"<0.25",
		)
		.to(all("map"), { autoAlpha: 1, duration: 0.3 }, "a+=1.2")
		.from(all("line"), { drawSVG: "0%", stagger: 0.12, duration: 0.35 }, "<")
		.to(all("yellow"), { autoAlpha: 1, stagger: 0.12, duration: 0.2 }, "<0.25")
		.addLabel("s1");

	// Scene 3: the found pieces go on the page. The rest goes on a pile outside.
	tl.addLabel("b", "+=0.1")
		.to(all("map"), { autoAlpha: 0, duration: 0.25 }, "b")
		.to(
			others,
			{
				x: (i) => poses.others[i][1].x,
				y: (i) => poses.others[i][1].y,
				scale: (i) => poses.others[i][1].scale ?? 1,
				rotation: (i) => poses.others[i][1].rotation,
				stagger: 0.04,
			},
			"b+=0.1",
		);
	move("page", { ...poses.page.full, autoAlpha: 1 }, "b+=0.15");
	pieces.forEach((piece, i) => {
		tl.to(piece, { ...poses.found[i][2] }, `b+=${0.35 + i * 0.12}`);
	});
	move("question", poses.question[2], "b+=0.75");
	move("rules", { ...poses.rules.full, autoAlpha: 1 }, "b+=0.75");
	move("robot", { ...poses.robot[0], autoAlpha: 1 }, "b+=0.9");
	tl.to(all("eye"), { x: -5, duration: 0.25 }, "b+=1.4")
		.to(all("outside"), { autoAlpha: 1, duration: 0.2 }, "b+=1.3")
		.from(all("cross"), { drawSVG: "0%", duration: 0.45 }, "<")
		.addLabel("s2");

	// Scene 4: the model has read the page and picks one token.
	tl.addLabel("c", "+=0.1").to(
		[all("outside"), others],
		{ autoAlpha: 0, duration: 0.25 },
		"c",
	);
	move("page", poses.page.small, "c+=0.1");
	move("rules", poses.rules.small, "c+=0.1");
	pieces.forEach((piece, i) => {
		tl.to(piece, { ...poses.found[i][3] }, "c+=0.1");
	});
	move("question", poses.question[3], "c+=0.1");
	move("robot", poses.robot[1], "c+=0.1");
	tl.to(all("eye"), { x: 0, y: 5, duration: 0.25 }, "c+=0.7")
		.to(all("next"), { autoAlpha: 1, duration: 0.25 }, "c+=0.7")
		.from(all("reads"), { drawSVG: "0%", duration: 0.3 }, "<")
		.from(
			all("bar"),
			{ scaleX: 0, transformOrigin: "0% 50%", stagger: 0.08, duration: 0.5 },
			"c+=0.8",
		)
		.to(all("slip"), { autoAlpha: 1, duration: 0.12 }, "c+=1.4");
	move("slip", poses.slip[1], "c+=1.5");
	tl.addLabel("s3");

	// Scene 5: back in the chat. The sheet that was used is the proof.
	tl.addLabel("d", "+=0.1")
		.to(all("next"), { autoAlpha: 0, duration: 0.25 }, "d")
		.to(
			[all("page"), all("rules"), pieces.slice(1)],
			{ autoAlpha: 0, duration: 0.25 },
			"d",
		)
		.to(all("name"), { autoAlpha: 0, duration: 0.2 }, "d");
	move("robot", poses.robot[2], "d+=0.1");
	move("question", poses.question[4], "d+=0.1");
	tl.to(pieces[0], { ...poses.found[0][4] }, "d+=0.1");
	move("slip", poses.slip[2], "d+=0.1");
	tl.to(all("eye"), { x: 5, y: 0, duration: 0.25 }, "d+=0.5")
		.to(all("reply"), { autoAlpha: 1, duration: 0.25 }, "d+=0.45")
		.from(
			all("mark"),
			{ scaleX: 0, transformOrigin: "0% 50%", duration: 0.4 },
			"d+=0.8",
		)
		.from(all("marked"), { autoAlpha: 0, duration: 0.2 }, "<0.15")
		.from(all("proof"), { drawSVG: "0%", duration: 0.35 }, "d+=1.1")
		.from(all("tick"), { drawSVG: "0%", duration: 0.4 }, "d+=1.35")
		.addLabel("s4");
	return tl;
}
