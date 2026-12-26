import type { ReactNode } from "react";

export function PageHeader({
	title,
	children,
}: {
	title: ReactNode;
	children?: ReactNode;
}) {
	return (
		<header className="pt-8 pb-8 sm:pt-10">
			<h1 className="display page-title max-w-[22ch]">{title}</h1>
			{children && <div className="mt-4 max-w-[62ch] text-lg">{children}</div>}
		</header>
	);
}

export function Page({ children }: { children: ReactNode }) {
	return <div className="mx-auto max-w-[88rem] px-4 sm:px-8">{children}</div>;
}
