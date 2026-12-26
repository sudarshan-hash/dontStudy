import {
	createRootRoute,
	HeadContent,
	Link,
	Outlet,
	ScriptOnce,
	Scripts,
	useRouter,
} from "@tanstack/react-router";
import { type ReactNode, useEffect } from "react";
import { Footer } from "#/components/layout/Footer";
import { Header } from "#/components/layout/Header";
import { Page, PageHeader } from "#/components/layout/PageHeader";
import { SmoothScroll } from "#/components/layout/SmoothScroll";
import { headScript } from "#/components/layout/ThemeToggle";
import { buttonClass } from "#/components/ui/Button";
import appCss from "../styles.css?url";

const icon =
	"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23ffe15a'/%3E%3Cpath d='M9 25V7h7a6 6 0 0 1 6 6v6a6 6 0 0 1-6 6z' fill='none' stroke='%23141d54' stroke-width='4'/%3E%3Cpath d='M4 18c8-5 16 2 24-4' fill='none' stroke='%23c91b39' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E";

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, viewport-fit=cover",
			},
			{ title: "dontStudy: get ready for AI Engineer jobs" },
			{
				name: "description",
				content:
					"A 42-day plan for AI Engineer and Agentic AI jobs: LLMs, RAG, tool calling, LangChain, LangGraph, agent harnesses, MCP, evals and deployment.",
			},
		],
		links: [
			{ rel: "icon", href: icon },
			{ rel: "stylesheet", href: appCss },
		],
	}),
	shellComponent: RootDocument,
	component: RootLayout,
	notFoundComponent: NotFound,
});

function RootDocument({ children }: { children: ReactNode }) {
	return (
		<html lang="en" suppressHydrationWarning>
			<head>
				<HeadContent />
				<ScriptOnce>{headScript}</ScriptOnce>
			</head>
			<body>
				{children}
				<Scripts />
			</body>
		</html>
	);
}

function RootLayout() {
	const router = useRouter();
	// View transitions don't move focus, so screen readers and keyboards would stay on the old link.
	useEffect(
		() =>
			router.subscribe("onRendered", (event) => {
				if (event.fromLocation && event.pathChanged)
					document.getElementById("main")?.focus({ preventScroll: true });
			}),
		[router],
	);
	return (
		<>
			<a
				href="#main"
				className="fixed top-2 left-2 z-50 -translate-y-20 rounded-lg bg-ink px-4 py-3 font-semibold text-paper focus:translate-y-0"
			>
				Skip to content
			</a>
			<SmoothScroll />
			<Header />
			<main id="main" tabIndex={-1}>
				<Outlet />
			</main>
			<Footer />
		</>
	);
}

function NotFound() {
	return (
		<Page>
			<PageHeader title="This page isn't in the notebook">
				<p>The link may be old or mistyped.</p>
				<Link to="/plan" className={buttonClass("solid", "mt-8")}>
					Go to the plan
				</Link>
			</PageHeader>
		</Page>
	);
}
