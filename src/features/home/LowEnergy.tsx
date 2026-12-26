import { Link } from "@tanstack/react-router";
import { Reveal } from "#/components/motion/Reveal";
import { buttonClass } from "#/components/ui/Button";
import { useProgress } from "#/lib/progress";

export function LowEnergy() {
	const { today } = useProgress();
	return (
		<section
			aria-labelledby="low-title"
			className="mx-auto max-w-[88rem] px-4 pt-16 sm:px-8 sm:pt-20"
		>
			<Reveal className="grid gap-10 rounded-xl bg-pen px-6 py-9 text-on-pen sm:px-12 sm:py-11 lg:grid-cols-2 lg:gap-20">
				<div data-reveal>
					<h2 id="low-title" className="display title">
						No energy today? Do the small version.
					</h2>
					<p className="mt-6 max-w-[48ch] text-lg">
						Every day has a 10-minute version. It keeps you going, and the full
						day waits for you until you have energy again.
					</p>
				</div>
				<div data-reveal className="self-end">
					<p className="font-semibold">Day {today.day}, in 10 minutes</p>
					<p className="mt-2 text-pretty font-hand text-2xl leading-snug sm:text-3xl">
						{today.tiny}
					</p>
					<Link
						to="/day/$day"
						params={{ day: String(today.day) }}
						search={{ tiny: true }}
						className={buttonClass("marker", "mt-8")}
					>
						Do the 10-minute version
					</Link>
				</div>
			</Reveal>
		</section>
	);
}
