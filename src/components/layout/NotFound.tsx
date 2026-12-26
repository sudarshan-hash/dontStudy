import { Link } from "@tanstack/react-router";
import { buttonClass } from "#/components/ui/Button";
import { Page, PageHeader } from "./PageHeader";

export function NotFound() {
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
