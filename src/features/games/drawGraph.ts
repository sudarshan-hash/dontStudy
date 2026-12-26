/** Rules of the "Draw the agent" game: which arrows work, and the LangGraph code for them. */
export type NodeId = "START" | "model" | "tools" | "person" | "END";
export type Edge = { from: NodeId; to: NodeId };

export type Request = {
	text: string;
	/** A refund changes something, so a person must approve it. */
	risky: boolean;
	reply: string;
};

export type Level = {
	nodes: NodeId[];
	requests: Request[];
};

const order: Request = {
	text: "Where is my order 1042?",
	risky: false,
	reply: "Your order is on the way. It is 3 days late.",
};

export const levels: Level[] = [
	{ nodes: ["START", "model", "tools", "END"], requests: [order] },
	{
		nodes: ["START", "model", "tools", "person", "END"],
		requests: [
			order,
			{
				text: "Please refund order 1042.",
				risky: true,
				reply: "Done. The refund was approved and paid.",
			},
		],
	},
];

export type Walk = { path: NodeId[]; problem?: string };

/** Follows the arrows for one request, like LangGraph would. */
export function walk(edges: Edge[], request: Request): Walk {
	const outOf = (node: NodeId) =>
		edges.filter((edge) => edge.from === node).map((edge) => edge.to);
	const path: NodeId[] = ["START"];
	const stop = (problem: string): Walk => ({ path, problem });

	for (const node of ["START", "tools", "person"] as const)
		if (outOf(node).length > 1)
			return stop(
				`${node} has two arrows out. Only the model chooses its way here. LangGraph would follow both arrows at the same time.`,
			);

	const first = outOf("START")[0];
	if (!first) return stop("Nothing starts. Draw an arrow from START.");
	if (first !== "model")
		return stop("The first step must be the model. It decides what to do.");
	path.push("model");

	const ways = outOf("model");
	if (ways.length === 0)
		return stop("The model asks for a tool, but no arrow goes out of it.");
	const askPerson = ways.includes("person");
	if (request.risky && askPerson) {
		path.push("person");
	} else if (ways.includes("tools")) {
		path.push("tools");
		if (request.risky)
			return stop(
				"The refund was paid and nobody was asked. Give the model a way to the person.",
			);
	} else if (askPerson) {
		path.push("person");
		return stop(
			"Now a person must approve every small question. Reading an order is safe, so give the model a direct way to the tools too.",
		);
	} else {
		return stop(
			"The model asks for a tool, but it cannot reach the tools. So it has to guess.",
		);
	}

	if (path.at(-1) === "person") {
		const next = outOf("person")[0];
		if (!next)
			return stop(
				"The person said yes, and then nothing happens. Where to now?",
			);
		if (next !== "tools") {
			path.push(next);
			return stop("The person said yes, but the refund tool never runs.");
		}
		path.push("tools");
	}

	const afterTools = outOf("tools")[0];
	if (!afterTools)
		return stop(
			"The tool has a result, but no arrow goes out. The model never reads it.",
		);
	path.push(afterTools);
	if (afterTools !== "model")
		return stop(
			afterTools === "END"
				? "The customer gets the raw tool result. Send it back to the model, so it can write a real answer."
				: "The result goes to the wrong place. The model has to read it.",
		);
	if (!ways.includes("END"))
		return stop("The model has its answer, but there is no way out to END.");
	path.push("END");
	return { path };
}

const quote = (node: NodeId) =>
	node === "START" || node === "END" ? node : `"${node}"`;

/** The same graph as LangGraph code. Checked with langgraph 1.3.6 for both finished levels. */
export function toCode(nodes: NodeId[], edges: Edge[]) {
	const work: Partial<Record<NodeId, string>> = {
		model: "call_model",
		tools: "run_tools",
		person: "ask_person",
	};
	const withPerson = nodes.includes("person");
	const lines = [
		"from langgraph.graph import END, START, MessagesState, StateGraph",
		"",
		"builder = StateGraph(MessagesState)",
		...nodes
			.filter((node) => work[node])
			.map((node) => `builder.add_node("${node}", ${work[node]})`),
		"",
	];
	if (edges.length === 0)
		lines.push("# Every arrow you draw adds a line here.");
	for (const node of nodes) {
		const targets = edges.filter((edge) => edge.from === node);
		if (node === "model" && targets.length > 1) {
			const list = targets.map((edge) => quote(edge.to)).join(", ");
			lines.push(
				"# choose() reads the last message and returns one of these:",
				`builder.add_conditional_edges("model", choose, [${list}])`,
			);
		} else {
			for (const edge of targets)
				lines.push(`builder.add_edge(${quote(node)}, ${quote(edge.to)})`);
		}
	}
	lines.push(
		"",
		withPerson
			? "graph = builder.compile(checkpointer=saver)  # needed for the pause"
			: "graph = builder.compile()",
	);
	return lines.join("\n");
}
