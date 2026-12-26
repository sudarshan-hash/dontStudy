import type { ConceptSlug } from "./types";

/**
 * Job posts for AI and GenAI engineers in India, read on 26 December 2026.
 * A skill with * is "nice to have" in the post. Nothing is added that the post does not name.
 */
export const jobsCheckedOn = "26 December 2026";

export type SkillKey =
	| "python"
	| "langgraph"
	| "rag"
	| "langchain"
	| "vectors"
	| "agents"
	| "fastapi"
	| "cloud"
	| "evals"
	| "docker"
	| "tools"
	| "tracing"
	| "frameworks"
	| "prompts"
	| "cicd"
	| "multiagent"
	| "guardrails"
	| "serving"
	| "sql"
	| "mcp"
	| "media"
	| "finetuning"
	| "rerank";

export type Skill = {
	key: SkillKey;
	name: string;
	/** What the posts call it. */
	also: string;
	concept: ConceptSlug;
	/** Same skill in a wider count of 30 AI jobs in India, when that count has it. */
	wider?: number;
};

export const skills: Skill[] = [
	{
		key: "python",
		name: "Python",
		also: "async code, clean APIs",
		concept: "local-models",
		wider: 25,
	},
	{
		key: "langgraph",
		name: "LangGraph",
		also: "agents as a graph, saved state",
		concept: "langgraph",
		wider: 8,
	},
	{
		key: "langchain",
		name: "LangChain",
		also: "create_agent, middleware",
		concept: "langchain",
		wider: 8,
	},
	{
		key: "rag",
		name: "RAG",
		also: "answers from company documents",
		concept: "rag",
		wider: 15,
	},
	{
		key: "vectors",
		name: "Vector databases",
		also: "pgvector, Pinecone, Qdrant, Milvus",
		concept: "vector-search",
		wider: 8,
	},
	{
		key: "agents",
		name: "AI agents",
		also: "agentic workflows",
		concept: "agent-loop",
		wider: 15,
	},
	{
		key: "fastapi",
		name: "FastAPI",
		also: "you already know this one",
		concept: "deploy",
	},
	{
		key: "cloud",
		name: "Cloud models",
		also: "Azure OpenAI, AWS Bedrock, Vertex AI",
		concept: "cloud-models",
		wider: 19,
	},
	{
		key: "evals",
		name: "Evals",
		also: "Ragas, DeepEval, LLM as a judge",
		concept: "evals",
		wider: 13,
	},
	{
		key: "docker",
		name: "Docker and Kubernetes",
		also: "containers",
		concept: "deploy",
		wider: 9,
	},
	{
		key: "tools",
		name: "Tool calling and JSON output",
		also: "function calling, Instructor",
		concept: "tool-calling",
	},
	{
		key: "tracing",
		name: "Tracing",
		also: "LangSmith, Langfuse, OpenTelemetry",
		concept: "observability",
		wider: 16,
	},
	{
		key: "frameworks",
		name: "Other frameworks",
		also: "LlamaIndex, CrewAI, AutoGen, Pydantic AI",
		concept: "agent-frameworks",
	},
	{
		key: "prompts",
		name: "Prompt and context engineering",
		also: "what the model gets to see",
		concept: "context-engineering",
	},
	{
		key: "cicd",
		name: "CI/CD",
		also: "GitHub Actions, tests on every change",
		concept: "deploy",
	},
	{
		key: "multiagent",
		name: "Multi-agent systems",
		also: "agents that work together",
		concept: "multi-agent",
	},
	{
		key: "guardrails",
		name: "Guardrails",
		also: "prompt injection defence",
		concept: "guardrails",
	},
	{
		key: "serving",
		name: "Running your own models",
		also: "vLLM, Ollama",
		concept: "local-models",
	},
	{
		key: "sql",
		name: "SQL and PostgreSQL",
		also: "you already know this one",
		concept: "text-to-sql",
		wider: 10,
	},
	{
		key: "mcp",
		name: "MCP",
		also: "one plug for all tools",
		concept: "mcp",
		wider: 5,
	},
	{
		key: "media",
		name: "Documents, images, voice",
		also: "PDF, OCR, multimodal",
		concept: "documents",
	},
	{
		key: "finetuning",
		name: "Finetuning",
		also: "LoRA, QLoRA",
		concept: "finetuning",
		wider: 5,
	},
	{
		key: "rerank",
		name: "Hybrid search and reranking",
		also: "BM25, rerankers",
		concept: "hybrid-search",
	},
];

export type Job = {
	company: string;
	place: string;
	/** Years of experience, as the post says it. */
	years?: string;
	href: string;
	/** True when we read only the list of tools, not the full text. */
	short?: true;
	/** Space separated skill keys. */
	asks: string;
};

const vidhya =
	"https://blog.contextvidhya.com/applied-ai-jobs-of-the-week-india-top-10-2026-11-05/";

export const jobs: Job[] = [
	{
		company: "Discover Dollar",
		place: "Bengaluru",
		years: "Internship",
		href: "https://jobs.techstars.com/companies/discover-dollar/jobs/96407049-ai-engineer-intern",
		asks: "python langgraph langchain agents mcp rag prompts tools tracing evals fastapi multiagent* sql* vectors* docker* cicd* cloud* media*",
	},
	{
		company: "SPA Enterprise",
		place: "India",
		years: "1 to 3 years",
		href: "https://jobpilot.suxrobgm.net/jobs/ai-engineer-at-spa-enterprise-774492",
		asks: "python fastapi langchain langgraph rag agents tools vectors cloud docker cicd evals",
	},
	{
		company: "Mobility Global",
		place: "Bengaluru",
		years: "1 to 5 years",
		href: "https://jobpilot.suxrobgm.net/jobs/ai-engineer-at-mobility-global-719582",
		asks: "python fastapi langgraph langchain frameworks sql vectors rag agents evals guardrails prompts",
	},
	{
		company: "Themesoft",
		place: "Chennai",
		years: "2 to 4 years",
		href: "https://jobfound.org/job/themesoft-inc-is-hiring-for-python-generative-ai-engineer-chennai-tamil-nadu-india-india-23-october-2026",
		asks: "python langchain langgraph rag agents prompts vectors fastapi cloud docker cicd tracing",
	},
	{
		company: "Neon Link",
		place: "Remote, India",
		years: "2 or more years",
		href: "https://neonlink.ai/careers/job/ai-engineer-india/",
		asks: "python tools rag vectors rerank agents langgraph frameworks evals tracing cloud* sql* finetuning*",
	},
	{
		company: "Aptlogica",
		place: "Remote, India",
		years: "3 to 7 years",
		href: "https://freehire.me/jobs/rag-engineer-ai-developer-langgraph-langchain-hiringblaze-dchev6pj",
		asks: "python fastapi langchain langgraph agents rag vectors sql docker rerank* evals* cloud* media*",
	},
	{
		company: "Tek Leaders",
		place: "Pune, Bengaluru",
		years: "4 to 8 years",
		href: "https://tekleaders.com/jobs/generative-ai-engineer/",
		asks: "python fastapi langchain vectors cloud rag prompts media langgraph*",
	},
	{
		company: "Unico Connect",
		place: "Mumbai",
		years: "5 or more years",
		href: "https://freehire.me/jobs/senior-ai-engineer-langgraph-langchain-unico-connect-rkicgirk",
		asks: "python fastapi langgraph langchain frameworks serving tools multiagent agents mcp prompts rag rerank evals tracing guardrails cloud docker cicd finetuning* media*",
	},
	{
		company: "Cognizant",
		place: "Chennai",
		years: "5 or more years",
		href: "https://careers.cognizant.com/india-en/jobs/20000398704/gen-ai-developer/",
		asks: "python fastapi langgraph langchain agents multiagent tools prompts rag vectors evals guardrails cloud docker tracing cicd",
	},
	{
		company: "Symphoni HR",
		place: "Bengaluru",
		years: "5 to 9 years",
		href: "https://freehire.me/jobs/artificial-intelligence-engineer-symphoni-hr-l2kqk4l6",
		asks: "python sql cloud langgraph frameworks multiagent agents tools rag vectors evals docker cicd tracing guardrails",
	},
	{
		company: "Synechron",
		place: "Bengaluru",
		years: "6 or more years",
		href: "https://jobalert.world/jobs/ai-generative-ai-engineer-python-llms-rag-ai-agents-azure-openai-aws-bedrock-at-synechron-bangalore-ka-j9654",
		asks: "python rag agents langchain langgraph mcp cloud fastapi docker cicd sql vectors prompts guardrails tracing finetuning* evals* multiagent* media*",
	},
	{
		company: "Spydra",
		place: "Bengaluru",
		years: "7 to 10 years",
		href: "https://freehire.me/jobs/genai-engineer-python-azure-spydra-oiomgyfk",
		asks: "python cloud vectors rag agents langgraph langchain tracing multiagent prompts evals cicd* finetuning*",
	},
	{
		company: "Onas Global",
		place: "Remote, India",
		years: "8 or more years",
		href: "https://itreferraljobs.careertoolkit.in/ai-engineer-generative-ai-jobs-remote/",
		asks: "python fastapi rag langchain langgraph agents docker cicd",
	},
	{
		company: "WowJobs",
		place: "Many cities",
		href: "https://freehire.me/jobs/ai-engineer-llm-rag-wowjobs-on4qnyzi",
		asks: "python fastapi langchain langgraph frameworks mcp rag rerank vectors cloud agents tools prompts guardrails evals tracing docker cicd sql multiagent*",
	},
	{
		company: "Walmart Global Tech",
		place: "Bengaluru",
		href: vidhya,
		short: true,
		asks: "python langgraph frameworks vectors serving fastapi tracing evals",
	},
	{
		company: "Freshworks",
		place: "Chennai",
		href: vidhya,
		short: true,
		asks: "python langgraph frameworks cloud tools vectors tracing",
	},
	{
		company: "Cisco",
		place: "Bengaluru",
		href: vidhya,
		short: true,
		asks: "mcp langgraph frameworks rag vectors cloud serving agents",
	},
	{
		company: "PhonePe",
		place: "Bengaluru",
		href: vidhya,
		short: true,
		asks: "langgraph vectors serving docker media agents",
	},
	{
		company: "Swiggy",
		place: "Bengaluru",
		href: vidhya,
		short: true,
		asks: "langgraph tools vectors serving fastapi",
	},
	{
		company: "JPMorgan Chase",
		place: "Hyderabad, Bengaluru",
		href: vidhya,
		short: true,
		asks: "langgraph frameworks vectors serving docker guardrails",
	},
	{
		company: "Wells Fargo",
		place: "Bengaluru, Hyderabad",
		href: vidhya,
		short: true,
		asks: "langchain frameworks rag vectors rerank cloud evals",
	},
	{
		company: "DotPe",
		place: "Gurugram",
		href: vidhya,
		short: true,
		asks: "langgraph frameworks tools vectors fastapi",
	},
	{
		company: "Cornerstone OnDemand",
		place: "Pune",
		href: vidhya,
		short: true,
		asks: "langgraph frameworks tools vectors cloud tracing",
	},
	{
		company: "Sarvam AI",
		place: "Bengaluru",
		href: vidhya,
		short: true,
		asks: "serving finetuning",
	},
];

export type Need = "must" | "nice";

/** What one job asks for: skill key to "must" or "nice". */
export function needsOf(job: Job) {
	return new Map<string, Need>(
		job.asks
			.split(" ")
			.map((ask) =>
				ask.endsWith("*") ? [ask.slice(0, -1), "nice"] : [ask, "must"],
			),
	);
}

const needs = jobs.map(needsOf);

/** Skills with the number of posts that name them, most wanted first. */
export const rankedSkills = skills
	.map((skill) => ({
		...skill,
		count: needs.filter((need) => need.has(skill.key)).length,
	}))
	.sort((a, b) => b.count - a.count);

export type NewsItem = {
	/** The part that gets the highlighter. */
	mark: string;
	text: string;
	todo: string;
	concept: ConceptSlug;
	source: { label: string; href: string };
};

const langchainSurvey = {
	label: "LangChain survey, December 2026, 1,106 answers",
	href: "https://www.langchain.com/state-of-agent-engineering?report=2027",
};
const datadog = {
	label: "Datadog, State of AI Engineering 2026",
	href: "https://datadoghq.com/state-of-ai-engineering/",
};

export const news: NewsItem[] = [
	{
		mark: "87% of teams",
		text: "that build agents now run evals. A year ago it was 71%.",
		todo: "Build your own small test set in week 3.",
		concept: "evals",
		source: langchainSurvey,
	},
	{
		mark: "Chains are old, create_agent is new.",
		text: "LangChain 1 moved the old chains to a separate package. Many tutorials online still teach them.",
		todo: "Learn create_agent and middleware, not the old chains.",
		concept: "langchain",
		source: {
			label: "LangChain v1 release notes",
			href: "https://docs.langchain.com/oss/python/releases/langchain-v1",
		},
	},
	{
		mark: "Security is the biggest blocker",
		text: "for 33% of companies. It was 16% a year ago.",
		todo: "Learn to limit what an agent can do.",
		concept: "guardrails",
		source: langchainSurvey,
	},
	{
		mark: "From top 30 to top 5",
		text: "on a coding benchmark. The team changed only the harness, not the model.",
		todo: "Learn what goes around the model.",
		concept: "agent-harness",
		source: {
			label: "Addy Osmani, Agent Harness Engineering, April 2026",
			href: "https://addyosmani.com/blog/agent-harness-engineering/",
		},
	},
	{
		mark: "Only 28% of model calls",
		text: "use the prompt cache, although it can make repeated text much cheaper.",
		todo: "An easy win to show in your project.",
		concept: "prompt-caching",
		source: datadog,
	},
	{
		mark: "69% of AI teams",
		text: "in a survey of 130 engineers use no ready agent framework.",
		todo: "So learn both: the plain loop first, then LangGraph.",
		concept: "agent-frameworks",
		source: {
			label: "Inngest, AI in Production 2026",
			href: "https://www.inngest.com/blog/ai-in-production-report-2026.md",
		},
	},
];

export const jobSources = [
	{
		label:
			"10 of the 24 posts: Context Vidhya, jobs of the week, 5 November 2026",
		href: vidhya,
	},
	{
		label:
			"Wider count: BuildAI Careers, 30 AI jobs in India, 27 November 2026",
		href: "https://buildaicareers.com/blog/ai-engineer-jobs-in-india/",
	},
	{
		label: "Outside India: 834 AI engineer posts, October 2026",
		href: "https://www.onetworesume.com/skills/ai-engineer",
	},
];
