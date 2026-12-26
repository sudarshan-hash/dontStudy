import {
	BookOpen,
	CalendarCheck,
	Gamepad2,
	Lightbulb,
	ListChecks,
} from "lucide-react";

/** The pages in the menu and in the footer. The icons are for the tab bar on phones. */
export const pages = [
	{ to: "/plan", label: "Plan", Icon: CalendarCheck },
	{ to: "/concepts", label: "Concepts", Icon: Lightbulb },
	{ to: "/labs", label: "Play", Icon: Gamepad2 },
	{ to: "/practices", label: "Practices", Icon: ListChecks },
	{ to: "/books", label: "Books", Icon: BookOpen },
] as const;
