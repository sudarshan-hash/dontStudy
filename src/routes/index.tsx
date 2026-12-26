import { createFileRoute } from "@tanstack/react-router";
import { Hero } from "#/features/home/Hero";
import { JobSkills } from "#/features/home/JobSkills";
import { Journey } from "#/features/home/Journey";
import { LowEnergy } from "#/features/home/LowEnergy";
import { PlayNow } from "#/features/home/PlayNow";
import { WeekPath } from "#/features/home/WeekPath";
import { WhatsNew } from "#/features/home/WhatsNew";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	return (
		<>
			<Hero />
			<JobSkills />
			<WhatsNew />
			<WeekPath />
			<PlayNow />
			<Journey />
			<LowEnergy />
		</>
	);
}
