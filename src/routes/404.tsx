import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "#/components/layout/NotFound";

/** The build writes this page to 404.html. The web host shows it for every wrong link. */
export const Route = createFileRoute("/404")({
	head: () => ({ meta: [{ title: "Page not found | dontStudy" }] }),
	component: NotFound,
});
