import type { Practice, Source } from "./types";

const book = (chapter: number): Source => ({
	label: `AI Engineering, ch. ${chapter}`,
	chapter,
});
const redis: Source = { label: "Redis: Getting RAG right" };

export const practices: Practice[] = [
	{
		id: "define-good-first",
		title: "Decide what a good answer is before you build",
		group: "Before you build",
		why: "If you cannot describe a good answer, you cannot test for it. The team then argues about opinions instead of results.",
		how: [
			"Write 3 to 5 rules for a good answer, such as 'uses only our policy' or 'under 80 words'.",
			"Write what the app must not do, such as giving legal advice.",
			"Agree on the lowest quality, the longest wait and the highest cost you can accept.",
		],
		sources: [book(1), book(4)],
	},
	{
		id: "start-simple",
		title: "Start with the simplest version that can work",
		group: "Before you build",
		why: "Each extra part can fail and makes debugging harder. Many apps need only a good prompt and one search step.",
		how: [
			"Build in this order: prompt, examples, simple search, then tools (functions the model can ask for), then agents (the model picks each next step).",
			"Add a new part only when a test shows a problem that it can fix.",
			"Write the first version without a framework, so you can see every model call.",
		],
		sources: [book(7), book(10)],
	},
	{
		id: "plan-for-last-mile",
		title: "Plan more time after the demo than before it",
		group: "Before you build",
		why: "A demo can be ready in days, but the last quality problems take much longer. LinkedIn reached 80% of the result it wanted in one month, and needed four more months to pass 95%.",
		how: [
			"Tell your manager that a working demo is the start, not the end.",
			"First release to your own team, or let a person check answers before they are sent.",
			"Give the app more freedom only when people accept most of its answers without changes.",
		],
		sources: [book(1)],
	},
	{
		id: "version-prompts",
		title: "Treat prompts like code",
		group: "Prompts and context",
		why: "A small change in a prompt can change many answers. Without versions, you cannot find what changed or go back.",
		how: [
			"Keep prompts in their own files in git, not inside route functions.",
			"Save the prompt version and the model name with every logged request.",
			"Run your test cases before you merge a prompt change.",
		],
		sources: [book(5)],
	},
	{
		id: "send-less-context",
		title: "Send only the context that helps",
		group: "Prompts and context",
		why: "Extra text costs money, adds waiting time and can hide the important part. Models use the middle of a long prompt less well.",
		how: [
			"Print the final prompt and remove text that does not help with this question.",
			"Put key instructions at the start or the end.",
			"Replace old chat messages with a short summary.",
		],
		sources: [book(5), book(6)],
	},
	{
		id: "validate-output",
		title: "Use a schema and validate every structured answer",
		group: "Prompts and context",
		why: "The model can return broken JSON, or valid JSON with wrong values. Your code must catch both before the data is used.",
		how: [
			"Define the output as a Pydantic model and pass its JSON schema to the API.",
			"Validate the response, then check the values against your database or business rules.",
			"Retry at most two times, then show a clear error or send the case to a person.",
		],
		sources: [book(2), book(10)],
	},
	{
		id: "check-retrieval-first",
		title: "Test the search before you test the answer",
		group: "RAG",
		why: "If the right text is not found, the model cannot answer correctly. Changing the prompt does not fix a search problem.",
		how: [
			"Write real questions and mark which text answers each one. We suggest 15 to 20 to start.",
			"Measure how often that text is in the top 5 results.",
			"For each wrong answer, look at the retrieved text before you change the prompt.",
		],
		sources: [book(6)],
	},
	{
		id: "chunk-by-structure",
		title: "Split documents by structure and keep metadata",
		group: "RAG",
		why: "A chunk (a small piece of a document) that starts in the middle of a sentence is hard to find and hard to use. Metadata lets you filter and show the source.",
		how: [
			"Split by heading and paragraph first, and by size only when a part is too long.",
			"Save the title, source, date and access rights with each chunk.",
			"Compare two or three chunk sizes with your own questions.",
		],
		sources: [book(6), redis],
	},
	{
		id: "combine-keyword-and-vector",
		title: "Combine keyword search with vector search",
		group: "RAG",
		why: "Vector search finds similar meaning but can miss exact names, ids and error codes. Keyword search finds those and is cheap to run.",
		how: [
			"Measure PostgreSQL full-text search first. It gives you a simple baseline.",
			"Add vector search and join the two lists by position, for example with reciprocal rank fusion.",
			"Keep the combination only if it finds more correct text on your test questions.",
		],
		sources: [book(6), book(7), redis],
	},
	{
		id: "small-clear-tools",
		title: "Give the model a few small, clear tools",
		group: "Agents",
		why: "With many or similar tools, the model picks the wrong one more often. Each tool description also uses space in the prompt.",
		how: [
			"Give each tool one purpose, a clear name and a short description of each parameter.",
			"Validate the arguments in code and return a short, useful error message.",
			"Look at the logs and remove tools that are never used or often fail.",
		],
		sources: [book(6)],
	},
	{
		id: "limit-the-loop",
		title: "Set hard limits on every agent",
		group: "Agents",
		why: "An agent can repeat steps without reaching the goal and use a lot of money. Small errors also add up as the number of steps grows.",
		how: [
			"Set a maximum number of steps, a time limit and a cost limit in code.",
			"When a limit is reached, stop and tell the user what was done and what was not.",
			"If the steps are always the same, write them as normal code instead of an agent.",
		],
		sources: [book(6)],
	},
	{
		id: "approve-risky-actions",
		title: "Ask a person before risky actions",
		group: "Agents",
		why: "The model can be wrong, or an attacker can trick it with hidden text. A wrong answer can be corrected, but a wrong payment or delete may not be.",
		how: [
			"Separate read tools from write tools, and start with read tools only.",
			"Show the exact action and its values, then wait for the user to confirm.",
			"Check permissions in your code with the logged-in user, not with data from the model.",
		],
		sources: [book(5), book(6)],
	},
	{
		id: "build-an-eval-set",
		title: "Build a small test set early",
		group: "Testing",
		why: "Without fixed test cases, you cannot know if a change made the app better or worse.",
		how: [
			"Collect real inputs with the expected result. Include typos and questions you should refuse. We suggest 20 to 50 to start.",
			"Run the set after every change to the prompt, the model or the search.",
			"Add each failure that a user reports as a new case.",
		],
		sources: [book(4)],
	},
	{
		id: "check-the-judge",
		title: "Check your LLM judge against your own scores",
		group: "Testing",
		why: "An LLM judge is a model that scores answers. It is fast, but it can be wrong, and its score can change with the model or the prompt.",
		how: [
			"Use pass or fail, or a short scale, and give an example for each score.",
			"Score some answers yourself and compare them with the judge. We suggest about 30.",
			"Set the judge's temperature to 0, and do not change its model or prompt between comparisons.",
		],
		sources: [book(3), book(4)],
	},
	{
		id: "log-every-step",
		title: "Log every step from the first day",
		group: "Production",
		why: "Model errors are often silent: the request succeeds, but the answer is wrong. You need the full history of a request to find the cause.",
		how: [
			"Save the final prompt, model, settings, retrieved text, tool calls, answer, tokens and time.",
			"Use one request id for all steps, so you can read them in order.",
			"Read some real conversations every day. Remove or protect private data in the logs.",
		],
		sources: [book(10)],
	},
	{
		id: "control-cost-and-wait",
		title: "Reduce the wait and the cost on purpose",
		group: "Production",
		why: "A slow app is annoying to use, and cost grows with every token (a small piece of text). Both are easier to fix when you measure them early.",
		how: [
			"Stream the answer, so the user sees the first words quickly.",
			"Use a smaller model for simple tasks if it passes your test set.",
			"Cache repeated answers, but never share a cached answer that contains personal data.",
			"Set a timeout, a retry limit and a daily spending limit.",
		],
		sources: [book(9), book(10), redis],
	},
];

console.log(practices.length);
