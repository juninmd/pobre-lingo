import type { DictionaryEntry } from "./dictionaryData";

export const DICTATION_ROUND_SIZE = 8;

export interface DictationBest {
	accuracy: number;
	total: number;
}

export const EMPTY_DICTATION_BEST: DictationBest = { accuracy: 0, total: 0 };

/** Ignora caixa, pontuação, espaços extras e apóstrofos tipográficos. */
export function normalizeDictation(input: string): string {
	return input
		.toLocaleLowerCase("en-US")
		.replace(/[’‘]/g, "'")
		.replace(/[^\p{L}\p{N}' -]/gu, " ")
		.replace(/\s+/g, " ")
		.trim();
}

export function isDictationCorrect(answer: string, expected: string): boolean {
	const normalized = normalizeDictation(answer);
	return normalized.length > 0 && normalized === normalizeDictation(expected);
}

export function dictationAccuracy(hits: number, total: number): number {
	if (total <= 0) return 0;
	return Math.round((hits / total) * 100);
}

/** Embaralha uma cópia e limita a rodada para não virar maratona. */
export function sampleDictationRound<T>(
	items: T[],
	random: () => number = Math.random,
	size = DICTATION_ROUND_SIZE,
): T[] {
	const copy = [...items];
	for (let i = copy.length - 1; i > 0; i -= 1) {
		const j = Math.floor(random() * (i + 1));
		[copy[i], copy[j]] = [copy[j], copy[i]];
	}
	return copy.slice(0, Math.max(0, size));
}

export function isDictationBest(value: unknown): value is DictationBest {
	if (typeof value !== "object" || value === null) return false;
	const record = value as Record<string, unknown>;
	return (
		typeof record.accuracy === "number" &&
		Number.isFinite(record.accuracy) &&
		record.accuracy >= 0 &&
		record.accuracy <= 100 &&
		typeof record.total === "number" &&
		Number.isInteger(record.total) &&
		record.total >= 0
	);
}

export function nextDictationBest(
	current: DictationBest,
	accuracy: number,
	total: number,
): DictationBest {
	if (total <= 0) return current;
	if (
		accuracy > current.accuracy ||
		(accuracy === current.accuracy && total > current.total)
	) {
		return { accuracy, total };
	}
	return current;
}

export function dictationEntries(
	entries: DictionaryEntry[],
): DictionaryEntry[] {
	return entries.filter((entry) => normalizeDictation(entry.word).length > 0);
}
