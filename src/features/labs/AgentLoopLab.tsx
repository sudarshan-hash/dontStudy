import { useEffect, useRef, useState } from "react";
import { Button } from "#/components/ui/Button";
import { RangeField } from "#/components/ui/RangeField";
import { cx } from "#/lib/cx";
import { gsap, motionDuration, useGSAP } from "#/lib/gsap";
import {
	type AgentMessage,
	type AgentOptions,
	type AgentPhase,
	type AgentRun,
	advance,
	openCall,
	outcomesOf,
	phaseOf,
	startRun,
	type ToolName,
} from "./logic/agentRun";
import { Conclusion, LabFrame, Switch } from "./parts";

const callCode: Record<ToolName, string> = {
	get_order: "get_order(order_id=1042)",
	send_email:
		'send_email(to="asha@example.com", text="Sorry, order 1042 is 3 days late.")',
};

function resultCode(message: Extract<AgentMessage, { role: "tool" }>) {
	if (message.outcome === "denied")
		return '{"error": "The user said no. Email not sent."}';
	if (message.outcome === "error")
		return '{"error": "The order system did not answer."}';
	return message.call === "get_order"
		? '{"order_id": 1042, "status": "on the road", "days_late": 3}'
		: '{"sent": true}';
}

type CodeLine = {
	code: string;
	phases: AgentPhase[];
	onlyWithApproval?: boolean;
};

/** The same loop in Python. `phases` says when a line is the one that runs next. */
const loopCode: CodeLine[] = [
	{ code: "for step in range(max_steps):", phases: [] },
	{ code: "    reply = ask_model(messages)", phases: ["model"] },
	{ code: "    messages.append(reply)", phases: [] },
	{ code: "    if not reply.tool_call:", phases: [] },
	{ code: "        return reply.text", phases: ["done"] },
	{
		code: "    ask_user_if_email(reply)",
		phases: ["approval"],
		onlyWithApproval: true,
	},
	{ code: "    result = run_tool(reply)", phases: ["tool"] },
	{ code: "    messages.append(result)", phases: [] },
	{ code: 'return "Stopped: step limit"', phases: ["stopped"] },
];

function describeRun(run: AgentRun, phase: AgentPhase, options: AgentOptions) {
	const last = run.messages[run.messages.length - 1];
	const call = openCall(run);
	if (phase === "stopped") {
		const limit =
			options.maxSteps === 1 ? "1 step" : `${options.maxSteps} steps`;
		const email = outcomesOf(run, "send_email").includes("ok")
			? "The email is already sent, but you got no final answer."
			: "The email was not sent, and you got no final answer.";
		return `Stopped: the limit is ${limit}. ${email}`;
	}
	if (phase === "approval")
		return "Your code stopped before sending the email. It waits for your answer.";
	if (phase === "tool")
		return `The model asked for ${call}. Nothing has run yet. Now your code must run it.`;
	if (phase === "done")
		return "The model answered without asking for a tool, so the loop ends.";
	if (last.role === "tool") {
		const action =
			last.outcome === "denied"
				? "You said no, so your code did not send the email."
				: `Your code ran ${last.call}.`;
		return `${action} The result is now in the messages, and the model will read all of them again.`;
	}
	return "The messages list has one message: your request. The model will read it.";
}

function buttonText(run: AgentRun, phase: AgentPhase) {
	if (phase === "model") return "Next step: the model decides";
	if (phase === "tool") return `Next step: your code runs ${openCall(run)}`;
	if (phase === "approval") return "Waiting for your answer";
	return phase === "done" ? "The run is finished" : "The run was stopped";
}

function Workers({ phase }: { phase: AgentPhase }) {
	const workers = [
		{
			name: "The model",
			job: "reads the messages and asks for a tool",
			busy: phase === "model",
		},
		{
			name: "Your Python code",
			job: "runs the tool and adds the result",
			busy: phase === "tool" || phase === "approval",
		},
	];
	return (
		<ul className="grid @md:grid-cols-2 gap-3">
			{workers.map(({ name, job, busy }) => (
				<li
					key={name}
					className={cx(
						"rounded-xl border-2 px-4 py-3 transition-colors duration-300",
						busy ? "border-ink bg-hi text-on-hi" : "border-rule bg-sheet",
					)}
				>
					<p className="flex flex-wrap justify-between gap-x-3 font-semibold">
						{name}
						{busy && <span className="font-hand">works next</span>}
					</p>
					<p className="text-sm leading-snug">{job}</p>
				</li>
			))}
		</ul>
	);
}

function MessageItem({ message }: { message: AgentMessage }) {
	const failed = message.role === "tool" && message.outcome !== "ok";
	const note =
		message.role === "user"
			? "your request"
			: message.role === "tool"
				? "result from your code"
				: "call" in message
					? "asks for a tool"
					: "final answer";
	return (
		<li className="grid @lg:grid-cols-[9rem_1fr] gap-x-4 gap-y-1 py-3">
			<div>
				<p className="font-bold font-mono text-sm">{message.role}</p>
				<p className={cx("text-sm", failed ? "text-red" : "text-ink-soft")}>
					{failed ? "error from your code" : note}
				</p>
			</div>
			{"text" in message ? (
				<p>{message.text}</p>
			) : (
				<code
					className={cx(
						"break-words font-mono text-sm leading-relaxed",
						failed && "text-red",
					)}
				>
					{message.role === "tool"
						? resultCode(message)
						: callCode[message.call]}
				</code>
			)}
		</li>
	);
}

function LoopCode({
	phase,
	askFirst,
}: {
	phase: AgentPhase;
	askFirst: boolean;
}) {
	return (
		<ol
			aria-label="The agent loop in Python"
			className="overflow-x-auto rounded-xl bg-code py-3 text-on-code"
		>
			{loopCode
				.filter((line) => askFirst || !line.onlyWithApproval)
				.map(({ code, phases }) => {
					const isNow = phases.includes(phase);
					return (
						<li
							key={code}
							aria-current={isNow ? "step" : undefined}
							className={cx(
								"flex w-max min-w-full gap-2 px-3 font-mono text-xs leading-6",
								isNow && "bg-hi font-bold text-on-hi",
							)}
						>
							<span aria-hidden="true" className="w-2">
								{isNow ? ">" : ""}
							</span>
							<code className="whitespace-pre">{code}</code>
						</li>
					);
				})}
		</ol>
	);
}

function Lesson({ run, phase }: { run: AgentRun; phase: AgentPhase }) {
	if (phase === "stopped") {
		return (
			<p>
				A step limit protects you from an agent that never ends and costs more
				and more money. But a stop can leave work half done, so your app must
				show what happened. Give the agent more steps to let it continue.
			</p>
		);
	}
	if (outcomesOf(run, "get_order").includes("error")) {
		return (
			<p>
				When a tool fails, send the error back as a normal result. The model can
				then try again or tell the truth. If you hide the error, it may guess.
			</p>
		);
	}
	if (outcomesOf(run, "send_email").includes("denied")) {
		return (
			<p>
				Your "no" also goes into the messages. The model reads it and changes
				its final answer.
			</p>
		);
	}
	if (phase === "approval") {
		return (
			<p>
				An email cannot be taken back. Ask a person before any action like this:
				sending, paying or deleting.
			</p>
		);
	}
	return (
		<p>
			An agent is a loop. The model decides, your code acts, and the result goes
			back to the model until the work is done.
		</p>
	);
}

export default function AgentLoopLab() {
	const [run, setRun] = useState(startRun);
	const [options, setOptions] = useState<AgentOptions>({
		maxSteps: 5,
		lookupFails: false,
		askFirst: false,
	});
	const listRef = useRef<HTMLOListElement>(null);
	const nextRef = useRef<HTMLButtonElement>(null);
	const approvalRef = useRef<HTMLElement>(null);

	const phase = phaseOf(run, options);
	const canGoOn = phase === "model" || phase === "tool";
	const isWaiting = phase === "approval";
	const count = run.messages.length;

	useGSAP(
		() => {
			if (count === 1 || motionDuration(1) === 0) return;
			gsap.from("li:last-child", {
				y: 18,
				opacity: 0,
				duration: 0.45,
				clearProps: "transform,opacity",
			});
		},
		{ scope: listRef, dependencies: [count], revertOnUpdate: true },
	);

	useEffect(() => {
		if (isWaiting) approvalRef.current?.focus();
	}, [isWaiting]);

	function change(next: Partial<AgentOptions>) {
		setOptions((current) => ({ ...current, ...next }));
	}

	function answer(reply: "yes" | "no") {
		setRun(advance(run, options, reply));
		nextRef.current?.focus();
	}

	return (
		<LabFrame>
			<div className="grid @2xl:grid-cols-2 items-start gap-x-8 gap-y-3">
				<RangeField
					label="Maximum steps"
					value={options.maxSteps}
					min={1}
					max={6}
					hint="One step is one call to the model."
					onChange={(maxSteps) => change({ maxSteps })}
				/>
				<div>
					<Switch
						label="Order lookup fails"
						checked={options.lookupFails}
						onChange={(lookupFails) => change({ lookupFails })}
					/>
					<Switch
						label="Ask me before sending email"
						checked={options.askFirst}
						onChange={(askFirst) => change({ askFirst })}
					/>
				</div>
			</div>

			<div className="flex flex-col gap-4">
				<Workers phase={phase} />
				<div className="flex flex-wrap items-center gap-3">
					<Button
						ref={nextRef}
						aria-disabled={!canGoOn}
						className="aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
						onClick={() => canGoOn && setRun(advance(run, options))}
					>
						{buttonText(run, phase)}
					</Button>
					<Button tone="outline" onClick={() => setRun(startRun())}>
						Start again
					</Button>
					<p className="font-mono text-sm">
						model calls: {run.steps} of {options.maxSteps}
					</p>
				</div>
				<p
					aria-live="polite"
					className={cx(
						"font-semibold text-lg",
						phase === "stopped" && "text-red",
					)}
				>
					{describeRun(run, phase, options)}
				</p>
				{isWaiting && (
					<section
						ref={approvalRef}
						tabIndex={-1}
						aria-label="Send this email?"
						className="rounded-xl border-2 border-ink border-dashed p-4"
					>
						<p className="font-semibold">Send this email?</p>
						<p className="mt-1">
							To asha@example.com: "Sorry, order 1042 is 3 days late."
						</p>
						<div className="mt-3 flex flex-wrap gap-3">
							<Button onClick={() => answer("yes")}>Yes, send it</Button>
							<Button tone="outline" onClick={() => answer("no")}>
								No, do not send
							</Button>
						</div>
					</section>
				)}
			</div>

			<div className="grid @3xl:grid-cols-[1.3fr_1fr] items-start gap-8">
				<section className="rounded-xl border border-rule bg-sheet @md:p-6 p-4">
					<h2 className="font-bold text-xl">
						The <code className="font-mono text-lg">messages</code> list
					</h2>
					<p className="mt-1 text-ink-soft text-sm">
						The model reads this full list at every step. "assistant" is the
						model.
					</p>
					<ol ref={listRef} className="mt-2 divide-y divide-rule">
						{run.messages.map((message) => (
							<MessageItem key={message.id} message={message} />
						))}
					</ol>
				</section>
				<section className="min-w-0">
					<h2 className="mb-2 font-bold text-xl">The code around the model</h2>
					<LoopCode phase={phase} askFirst={options.askFirst} />
					<p className="mt-2 text-ink-soft text-sm">
						The yellow line is where the loop is now. This is simple code, not a
						full program.
					</p>
				</section>
			</div>

			<Conclusion>
				<p>
					The model never runs anything. It only writes the name of a tool and
					its arguments. Your code decides if the tool runs.
				</p>
				<Lesson run={run} phase={phase} />
			</Conclusion>
		</LabFrame>
	);
}
