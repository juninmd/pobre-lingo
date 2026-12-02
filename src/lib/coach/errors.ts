import { grammarPatterns } from "./patternsGrammar";
import { usagePatterns } from "./patternsUsage";
import type { CoachFinding } from "./types";

export type ErrorPattern = {
	id: string;
	category: CoachFinding["category"];
	pattern: RegExp;
	/** Recebe os grupos capturados e o trecho casado; devolve a forma correta. */
	fix: (groups: string[], match: string) => string;
	whyPt: string;
	ruleHref?: string;
};

export const ERROR_PATTERNS: ErrorPattern[] = [
	...grammarPatterns,
	...usagePatterns,
];

/** Divide por fim de frase sem perder a pontuação. */
export function splitSentences(text: string): string[] {
	return text
		.split(/(?<=[.!?])\s+|\n+/)
		.map((sentence) => sentence.trim())
		.filter(Boolean);
}

/** Mantém a maiúscula do trecho original quando a correção começa a frase. */
function matchCase(original: string, corrected: string): string {
	if (!original || !corrected) return corrected;
	const first = original[0];
	const rest = corrected.slice(1);
	return first === first.toUpperCase()
		? `${corrected[0].toUpperCase()}${rest}`
		: `${corrected[0].toLowerCase()}${rest}`;
}

/**
 * Correções determinísticas, sem IA: cada padrão é uma interferência comum de
 * quem fala português. O texto é dado, nunca instrução.
 */
export function findIssues(text: string): {
	findings: CoachFinding[];
	corrected: string;
} {
	const findings: CoachFinding[] = [];
	const seen = new Set<string>();
	const correctedSentences: string[] = [];
	for (const sentence of splitSentences(text)) {
		let current = sentence;
		for (const rule of ERROR_PATTERNS) {
			const flags = rule.pattern.flags.includes("g")
				? rule.pattern.flags
				: `${rule.pattern.flags}g`;
			const regex = new RegExp(rule.pattern.source, flags);
			current = current.replace(regex, (match: string, ...args: unknown[]) => {
				const groups = args
					.slice(0, -2)
					.map((value) => (typeof value === "string" ? value : ""));
				const fixed = rule.fix(groups, match);
				const corrected = matchCase(match, fixed);
				const key = `${rule.id}:${match.toLowerCase()}`;
				if (!seen.has(key)) {
					seen.add(key);
					findings.push({
						id: rule.id,
						category: rule.category,
						original: match,
						corrected,
						sentence,
						whyPt: rule.whyPt,
						ruleHref: rule.ruleHref,
					});
				}
				return corrected;
			});
		}
		correctedSentences.push(current);
	}
	return { findings, corrected: correctedSentences.join(" ") };
}
