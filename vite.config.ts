import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
	resolve: { tsconfigPaths: true },
	// Loaded late in the browser, so Vite would find it late and reload the page.
	optimizeDeps: { include: ["matter-js"] },
	// GSAP ships untyped-module ESM files, so Node cannot import them directly during SSR.
	ssr: { noExternal: ["gsap", "@gsap/react"] },
	plugins: [
		tailwindcss(),
		tanstackStart({
			pages: [{ path: "/404", prerender: { outputPath: "/404.html" } }],
			// The site needs no server, so the build writes every page as a ready HTML file.
			prerender: {
				enabled: true,
				crawlLinks: true,
				// "?tiny=true" is the same file as the full day. The browser picks the version.
				filter: ({ path }) => !/[?#]/.test(path),
			},
		}),
		viteReact(),
	],
});
