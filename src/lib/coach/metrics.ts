import type { CoachTurn } from "./types";

export const FILLERS = [
	"um",
	"uh",
	"erm",
	"hmm",
	"you know",
	"i mean",
	"kind of",
	"sort of",
	"actually",
	"basically",
];

export const CONNECTORS = [
	"because",
	"although",
	"though",
	"however",
	"so",
	"but",
	"and",
	"also",
	"therefore",
	"since",
	"while",
	"unless",
	"which",
	"that",
	"for example",
	"in addition",
	"on the other hand",
];

export type CoachMetrics = {
	words: number;
	userText: string;
	userTurns: number;
	questionsAsked: number;
	avgWordsPerTurn: number;
	uniqueRatio: number;
	longWordRatio: number;
	sentences: number;
	fillers: { word: string; count: number }[];
	fillerTotal: number;
	connectorDensity: number;
};

const countOccurrences = (text: string, term: string) =>
	text.split(new RegExp(`\\b${term}\\b`, "gi")).length - 1;

export function collectMetrics(turns: CoachTurn[]): CoachMetrics {
	const userTurns = turns.filter((turn) => turn.role === "user");
	const userText = userTurns
		.map((turn) => turn.content)
		.join(" ")
		.trim();
	const words = userText.match(/[a-z']+/gi) ?? [];
	const lowered = words.map((word) => word.toLowerCase());
	const unique = new Set(lowered);
	const sentences = Math.max(1, (userText.match(/[.!?]+/g) ?? []).length);
	const fillers = FILLERS.map((word) => ({
		word,
		count: countOccurrences(userText, word),
	})).filter((item) => item.count > 0);
	const connectors = CONNECTORS.reduce(
		(total, word) => total + countOccurrences(userText, word),
		0,
	);
	return {
		words: words.length,
		userText,
		userTurns: userTurns.length,
		questionsAsked: userTurns.filter((turn) => turn.content.includes("?"))
			.length,
		avgWordsPerTurn:
			userTurns.length === 0
				? 0
				: Math.round((words.length / userTurns.length) * 10) / 10,
		uniqueRatio: words.length === 0 ? 0 : unique.size / words.length,
		longWordRatio:
			words.length === 0
				? 0
				: lowered.filter((word) => word.length >= 7).length / words.length,
		sentences,
		fillers,
		fillerTotal: fillers.reduce((total, item) => total + item.count, 0),
		connectorDensity: connectors / sentences,
	};
}
