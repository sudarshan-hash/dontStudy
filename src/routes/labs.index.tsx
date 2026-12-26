import { createFileRoute } from "@tanstack/react-router";
import { Page, PageHeader } from "#/components/layout/PageHeader";
import { Reveal } from "#/components/motion/Reveal";
import { games, type LabMeta, plainLabs } from "#/features/labs/meta";
import { PlayRow } from "#/features/labs/PlayLinks";
import { useStars } from "#/lib/stars";

export const Route = createFileRoute("/labs/")({
	head: () => ({ meta: [{ title: "Play | dontStudy" }] }),
	component: Labs,
});

function Labs() {
	const stars = useStars();
	const found = games.filter((game) => stars[game.slug]).length;
	return (
		<Page>
			<PageHeader title="Do the AI's job with your mouse">
				<p>
					In the games you make the choices of an AI engineer, and you see what
					goes wrong. Each one takes about three minutes.
				</p>
			</PageHeader>
			<Group
				title="Games"
				hint={
					found > 0
						? `You have ${found} of ${games.length} stars.`
						: "Finish a game to get its star."
				}
				items={games}
			/>
			<Group
				title="Labs"
				hint="No goal. Move things and see what changes."
				items={plainLabs}
			/>
		</Page>
	);
}

function Group({
	title,
	hint,
	items,
}: {
	title: string;
	hint: string;
	items: LabMeta[];
}) {
	return (
		<section aria-label={title} className="mb-20">
			<div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-8">
				<h2 className="font-bold text-3xl">{title}</h2>
				<p className="text-lg">{hint}</p>
			</div>
			<Reveal>
				<ul className="border-ink border-t-2">
					{items.map((item) => (
						<PlayRow key={item.slug} item={item} />
					))}
				</ul>
			</Reveal>
		</section>
	);
}
