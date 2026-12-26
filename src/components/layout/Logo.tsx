export function Logo() {
	return (
		<span
			aria-hidden
			className="font-extrabold text-2xl leading-none tracking-tight"
			style={{ fontStretch: "85%" }}
		>
			dont
			<span className="relative inline-block">
				Study
				<svg
					viewBox="0 0 100 20"
					preserveAspectRatio="none"
					className="absolute inset-x-[-4%] top-[38%] h-[38%] w-[108%] text-red"
					aria-hidden="true"
				>
					<path
						d="M2 13 C 22 6, 44 14, 62 8 S 90 6, 98 10"
						fill="none"
						stroke="currentColor"
						strokeWidth="3"
						strokeLinecap="round"
						vectorEffect="non-scaling-stroke"
					/>
				</svg>
			</span>
		</span>
	);
}
