/** Where every object of the film stands in each scene. The stage is 480 by 480. */

/** The real o200k tokens of the question, with their numbers. */
export const tokens: [word: string, id: number][] = [
	["How", 5299],
	["many", 1991],
	["days", 3376],
	["do", 621],
	["I", 357],
	["have", 679],
	["to", 316],
	["return", 622],
	["a", 261],
	["sale", 7357],
	["item", 2169],
	["?", 30],
];
export const chipAt = (index: number) => ({
	x: 21 + (index % 4) * 112,
	y: 240 + Math.floor(index / 4) * 76,
});

/** bge-m3 really puts these three closest to the question, in this order. */
export const found = [
	{ title: "Sale items", text: "return in 14 days" },
	{ title: "Refunds", text: "take 5 working days" },
	{ title: "Returns", text: "bring the bill" },
];
export const others = [
	"Gift cards",
	"Delivery",
	"Size guide",
	"Store hours",
	"Careers",
];

/** Example numbers. The page says so. */
export const guesses = [
	{ word: "14", share: 86 },
	{ word: "30", share: 8 },
	{ word: "5", share: 4 },
	{ word: "seven", share: 2 },
];

export type Pose = {
	x: number;
	y: number;
	scale?: number;
	rotation?: number;
	autoAlpha?: number;
};

const page = { x: 14, y: 10 };
const small = { x: 18, y: 14, scale: 0.37 };
/** The same place on the page after the page became small. */
const shrink = ({ x, y }: Pose): Pose => ({
	x: small.x + (x - page.x) * small.scale,
	y: small.y + (y - page.y) * small.scale,
	scale: small.scale,
});

const onPage = {
	rules: { x: 34, y: 60 },
	found: [
		{ x: 34, y: 130 },
		{ x: 34, y: 206 },
		{ x: 34, y: 282 },
	],
	question: { x: 29, y: 364 },
};
const gone = { autoAlpha: 0 };

/** One pose for each scene. */
export const poses = {
	question: [
		{ x: 150, y: 68 },
		{ x: 135, y: 206, scale: 0.7 },
		{ ...onPage.question, scale: 1 },
		shrink(onPage.question),
		{ x: 150, y: 68, scale: 1 },
	],
	found: [
		[
			{ x: 14, y: 96, autoAlpha: 0, scale: 0.6 },
			{ x: 14, y: 96, rotation: -2 },
			{ ...onPage.found[0], rotation: 0 },
			shrink(onPage.found[0]),
			{ x: 172, y: 376, scale: 1.25, rotation: -3 },
		],
		[
			{ x: 256, y: 92, autoAlpha: 0, scale: 0.6 },
			{ x: 256, y: 92, rotation: 2 },
			{ ...onPage.found[1], rotation: 0 },
			shrink(onPage.found[1]),
			{ ...shrink(onPage.found[1]), ...gone },
		],
		[
			{ x: 135, y: 322, autoAlpha: 0, scale: 0.6 },
			{ x: 135, y: 322, rotation: 1 },
			{ ...onPage.found[2], rotation: 0 },
			shrink(onPage.found[2]),
			{ ...shrink(onPage.found[2]), ...gone },
		],
	],
	/** On the map they are far away. Later they lie on a pile that the model never sees. */
	others: [
		[
			{ x: 10, y: 14, rotation: -3 },
			{ x: 364, y: 322, scale: 0.72, rotation: -9 },
		],
		[
			{ x: 172, y: 6, rotation: 1 },
			{ x: 372, y: 334, scale: 0.72, rotation: 6 },
		],
		[
			{ x: 336, y: 16, rotation: 3 },
			{ x: 366, y: 350, scale: 0.72, rotation: -4 },
		],
		[
			{ x: 10, y: 420, rotation: 2 },
			{ x: 374, y: 366, scale: 0.72, rotation: 8 },
		],
		[
			{ x: 336, y: 418, rotation: -2 },
			{ x: 366, y: 384, scale: 0.72, rotation: -2 },
		],
	],
	page: { full: { ...page, scale: 1 }, small },
	rules: { full: onPage.rules, small: shrink(onPage.rules) },
	robot: [
		{ x: 362, y: 96, scale: 1 },
		{ x: 204, y: 22, scale: 1.12 },
		{ x: 28, y: 188, scale: 0.5 },
	],
	/** The picked token "14" goes from the list to the sentence, then into the answer. */
	slip: [
		{ x: 14, y: 288, scale: 0.8 },
		{ x: 194, y: 213, scale: 1 },
		{ x: 236, y: 177, scale: 0.72 },
	],
} satisfies Record<string, unknown>;

export const moveTo = ({ x, y, scale = 1, rotation = 0 }: Pose) =>
	`translate(${x} ${y}) rotate(${rotation}) scale(${scale})`;
