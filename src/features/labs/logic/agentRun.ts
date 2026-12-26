export type AgentOptions = {
	maxSteps: number;
	lookupFails: boolean;
	askFirst: boolean;
};
export type ToolName = "get_order" | "send_email";
export type ToolOutcome = "ok" | "error" | "denied";

export type AgentMessage = { id: number } & (
	| { role: "user"; text: string }
	| { role: "assistant"; call: ToolName }
	| { role: "assistant"; text: string }
	| { role: "tool"; call: ToolName; outcome: ToolOutcome }
);

/** `steps` counts calls to the model. */
export type AgentRun = { messages: AgentMessage[]; steps: number };

/** Who has to act now. */
export type AgentPhase = "model" | "tool" | "approval" | "done" | "stopped";

export function startRun(): AgentRun {
	return {
		messages: [
			{
				id: 0,
				role: "user",
				text: "Is order 1042 late? If yes, email the customer.",
			},
		],
		steps: 0,
	};
}

/** The phase follows from the last message and the options, so changing an option takes effect at once. */
export function phaseOf(run: AgentRun, options: AgentOptions): AgentPhase {
	const last = run.messages[run.messages.length - 1];
	if (last.role !== "assistant")
		return run.steps >= options.maxSteps ? "stopped" : "model";
	if (!("call" in last)) return "done";
	return last.call === "send_email" && options.askFirst ? "approval" : "tool";
}

/** The tool the model asked for and that has not run yet. */
export function openCall(run: AgentRun): ToolName | null {
	const last = run.messages[run.messages.length - 1];
	return last.role === "assistant" && "call" in last ? last.call : null;
}

export function outcomesOf(run: AgentRun, call: ToolName): ToolOutcome[] {
	return run.messages.flatMap((message) =>
		message.role === "tool" && message.call === call ? [message.outcome] : [],
	);
}

/** Plays the part of the model. Like a real model, it only looks at the messages. */
function decide(run: AgentRun): { call: ToolName } | { text: string } {
	const lookups = outcomesOf(run, "get_order");
	const emails = outcomesOf(run, "send_email");
	if (!lookups.includes("ok")) {
		if (lookups.length < 2) return { call: "get_order" };
		return {
			text: "I could not check order 1042. The order system did not answer. I did not send an email.",
		};
	}
	if (emails.length === 0) return { call: "send_email" };
	if (emails.includes("ok"))
		return {
			text: "Order 1042 is 3 days late. I sent an email to the customer.",
		};
	return {
		text: "Order 1042 is 3 days late. I did not send the email, because you said no.",
	};
}

/** Adds exactly one message. `answer` is needed only while the run waits for approval. */
export function advance(
	run: AgentRun,
	options: AgentOptions,
	answer?: "yes" | "no",
): AgentRun {
	const phase = phaseOf(run, options);
	const id = run.messages.length;
	const call = openCall(run);
	if (phase === "model") {
		return {
			messages: [...run.messages, { id, role: "assistant", ...decide(run) }],
			steps: run.steps + 1,
		};
	}
	if (call === null || (phase === "approval" && !answer)) return run;
	const failed = call === "get_order" && options.lookupFails;
	const outcome: ToolOutcome =
		phase === "approval" && answer === "no"
			? "denied"
			: failed
				? "error"
				: "ok";
	return {
		...run,
		messages: [...run.messages, { id, role: "tool", call, outcome }],
	};
}
