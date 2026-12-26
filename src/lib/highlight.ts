import type { CodeSample } from "#/content/types";

export type CodePart = {
	text: string;
	kind?: "comment" | "string" | "keyword" | "number";
};

const KEYWORDS: Record<CodeSample["lang"], string> = {
	python:
		"from|import|def|class|return|for|in|if|else|elif|while|break|continue|not|and|or|is|None|True|False|async|await|with|as|try|except|raise|lambda|yield",
	sql: "CREATE|EXTENSION|IF|NOT|EXISTS|TABLE|PRIMARY|KEY|NULL|SELECT|FROM|WHERE|ORDER|BY|LIMIT|AS|INSERT|INTO|VALUES|INDEX|ON|USING|WITH|AND|OR|DESC|JOIN|FULL|OUTER|UNION|ALL|GROUP",
	bash: "uv|run|docker|pnpm|python|export",
	json: "true|false|null",
};

/** Small highlighter for the short samples on this site. Not a full parser. */
export function highlight(code: string, lang: CodeSample["lang"]): CodePart[] {
	const comment =
		lang === "sql" ? "--[^\\n]*" : lang === "json" ? "(?!)" : "#[^\\n]*";
	const pattern = new RegExp(
		`(${comment})|("""[\\s\\S]*?"""|"(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*')|\\b(${KEYWORDS[lang]})\\b|\\b(\\d+(?:\\.\\d+)?)\\b`,
		"g",
	);
	const parts: CodePart[] = [];
	let last = 0;
	for (const match of code.matchAll(pattern)) {
		if (match.index > last) parts.push({ text: code.slice(last, match.index) });
		const kind = match[1]
			? "comment"
			: match[2]
				? "string"
				: match[3]
					? "keyword"
					: "number";
		parts.push({ text: match[0], kind });
		last = match.index + match[0].length;
	}
	if (last < code.length) parts.push({ text: code.slice(last) });
	return parts;
}
