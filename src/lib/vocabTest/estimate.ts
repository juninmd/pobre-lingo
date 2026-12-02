import type { CEFRLevel } from "@/lib/cefr";
import { LEVEL_VOCAB_TARGETS } from "@/lib/coreVocabularyMeta";
import { BAND_SIZE } from "./sampler";

const Z_90 = 1.6449;

export type BandResult = {
	band: number;
	sample: number;
	known: number;
	rate: number;
	/** Palavras estimadas dentro da faixa. */
	estimate: number;
	low: number;
	high: number;
};

export type VocabEstimate = {
	estimate: number;
	low: number;
	high: number;
	level: CEFRLevel;
	perBand: BandResult[];
};

/** Intervalo de Wilson: com amostra pequena, é melhor que a aproximação normal. */
export function wilsonInterval(
	known: number,
	sample: number,
	z = Z_90,
): { low: number; high: number } {
	if (sample <= 0) return { low: 0, high: 1 };
	const p = Math.min(1, Math.max(0, known / sample));
	const denominator = 1 + (z * z) / sample;
	const center = (p + (z * z) / (2 * sample)) / denominator;
	const margin =
		(z * Math.sqrt((p * (1 - p)) / sample + (z * z) / (4 * sample * sample))) /
		denominator;
	return {
		low: Math.max(0, center - margin),
		high: Math.min(1, center + margin),
	};
}

/** Estimativa de vocabulário receptivo a partir da amostra por faixa de frequência. */
export function estimateVocabulary(
	answers: { band: number; correct: boolean }[],
): VocabEstimate {
	const bands = [...new Set(answers.map((answer) => answer.band))].sort(
		(a, b) => a - b,
	);
	const perBand = bands.map((band) => {
		const items = answers.filter((answer) => answer.band === band);
		const known = items.filter((answer) => answer.correct).length;
		const sample = items.length;
		const rate = sample === 0 ? 0 : known / sample;
		const interval = wilsonInterval(known, sample);
		return {
			band,
			sample,
			known,
			rate,
			estimate: Math.round(rate * BAND_SIZE),
			low: Math.round(interval.low * BAND_SIZE),
			high: Math.round(interval.high * BAND_SIZE),
		};
	});
	const estimate = perBand.reduce((total, item) => total + item.estimate, 0);
	const low = perBand.reduce((total, item) => total + item.low, 0);
	const high = Math.min(
		BAND_SIZE * bands.length,
		perBand.reduce((total, item) => total + item.high, 0),
	);
	return {
		estimate: Math.min(BAND_SIZE * bands.length, estimate),
		low: Math.min(estimate, low),
		high: Math.max(estimate, high),
		level: levelForEstimate(estimate),
		perBand,
	};
}

const ORDER: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

/** Compara a estimativa com os alvos de vocabulário receptivo por nível. */
export function levelForEstimate(estimate: number): CEFRLevel {
	let level: CEFRLevel = "A1";
	for (const candidate of ORDER) {
		if (estimate >= LEVEL_VOCAB_TARGETS[candidate]) level = candidate;
	}
	return level;
}
