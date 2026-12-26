import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Suspense } from "react";
import { Page } from "#/components/layout/PageHeader";
import { buttonClass } from "#/components/ui/Button";
import { labMeta } from "#/features/labs/meta";
import { labs } from "#/features/labs/registry";

export const Route = createFileRoute("/labs/$slug")({
	loader: ({ params }) => {
		const lab = labMeta.find((item) => item.slug === params.slug);
		if (!lab) throw notFound();
		return { lab };
	},
	head: ({ loaderData }) => ({
		meta: [
			{
				title: loaderData ? `${loaderData.lab.title} | dontStudy` : "dontStudy",
			},
		],
	}),
	component: LabPage,
});

function LabPage() {
	const { lab } = Route.useLoaderData();
	const Lab = labs[lab.slug];
	const next =
		labMeta[
			(labMeta.findIndex((item) => item.slug === lab.slug) + 1) % labMeta.length
		];
	return (
		<Page>
			<header className="pt-6 pb-7">
				<Link to="/labs" className={buttonClass("quiet")}>
					All games and labs
				</Link>
				<h1 className="display mt-1 max-w-[32ch] text-[clamp(2.2rem,4.6vw,3.9rem)]">
					{lab.question}
				</h1>
			</header>
			<Suspense
				fallback={<p className="min-h-[36rem] text-ink-soft">Loading...</p>}
			>
				<Lab />
			</Suspense>
			<nav
				aria-label="What next"
				className="mt-16 flex flex-wrap justify-between gap-4 border-rule border-t pt-6"
			>
				{lab.concept ? (
					<Link
						to="/concepts/$slug"
						params={{ slug: lab.concept }}
						className={buttonClass("outline")}
					>
						Read the short explanation
					</Link>
				) : (
					<Link to="/concepts" className={buttonClass("outline")}>
						See all lessons
					</Link>
				)}
				<Link
					to="/labs/$slug"
					params={{ slug: next.slug }}
					className={buttonClass("quiet")}
				>
					Next: {next.title} <ArrowRight aria-hidden size={18} />
				</Link>
			</nav>
		</Page>
	);
}
