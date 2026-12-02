import type { CEFRLevel } from "@/lib/cefr";
import type { CoachMetrics } from "./metrics";
import type { CoachConfidence } from "./types";

const LEVELS: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

const TARGET_WORDS: Record<CEFRLevel, number> = {
	A1: 6,
	A2: 9,
	B1: 13,
	B2: 18,
	C1: 24,
	C2: 30,
};

const TARGET_DIVERSITY: Record<CEFRLevel, number> = {
	A1: 0.5,
	A2: 0.55,
	B1: 0.6,
	B2: 0.65,
	C1: 0.7,
	C2: 0.72,
};

const TARGET_LONG_WORDS: Record<CEFRLevel, number> = {
	A1: 0.04,
	A2: 0.07,
	B1: 0.11,
	B2: 0.15,
	C1: 0.2,
	C2: 0.22,
};

const clamp = (value: number, min = 0, max = 100) =>
	Math.min(max, Math.max(min, Math.round(value)));

const ratio = (value: number, target: number) =>
	target <= 0 ? 0 : clamp((value / target) * 100);

export type ScoredSession = {
	scores: {
		fluency: number;
		range: number;
		accuracy: number;
		interaction: number;
	};
	overall: number;
	cefr: CEFRLevel;
	confidence: CoachConfidence;
};

export function confidenceFor(words: number): CoachConfidence {
	if (words >= 90) return "high";
	if (words >= 40) return "medium";
	return "low";
}

/** Nota de cada eixo, de 0 a 100. São heurísticas escritas, não um exame. */
export function scoreSession(
	metrics: CoachMetrics,
	findingsCount: number,
	level: CEFRLevel,
): ScoredSession {
	const target = TARGET_WORDS[level];
	const lengthScore = ratio(metrics.avgWordsPerTurn, target);
	const connectorScore = ratio(metrics.connectorDensity, 0.45);
	const fluency = clamp(
		lengthScore * 0.65 + connectorScore * 0.35 - metrics.fillerTotal * 2.5,
	);

	const diversityScore = ratio(metrics.uniqueRatio, TARGET_DIVERSITY[level]);
	const longWordScore = ratio(metrics.longWordRatio, TARGET_LONG_WORDS[level]);
	const range = clamp(diversityScore * 0.6 + longWordScore * 0.4);

	const errorsPer100 =
		metrics.words === 0 ? 0 : (findingsCount / metrics.words) * 100;
	const accuracy = clamp(100 - errorsPer100 * 10, 0, 100);

	const turnScore = ratio(metrics.userTurns, 5);
	const questionScore = ratio(metrics.questionsAsked, 2);
	const interaction = clamp(
		turnScore * 0.5 + questionScore * 0.3 + lengthScore * 0.2,
	);

	const overall = clamp(
		(fluency * 0.3 + range * 0.25 + accuracy * 0.3 + interaction * 0.15) *
			// Poucas respostas não sustentam nota alta, mesmo com frases longas.
			(0.55 + 0.45 * Math.min(1, metrics.userTurns / 4)),
	);

	return {
		scores: { fluency, range, accuracy, interaction },
		overall,
		cefr: estimateLevel(overall, metrics.words, accuracy),
		confidence: confidenceFor(metrics.words),
	};
}

/**
 * A faixa vem da nota, mas não sobe acima do que a fala sustenta: volume de
 * palavras e precisão funcionam como tetos.
 */
export function estimateLevel(
	overall: number,
	words: number,
	accuracy = 100,
): CEFRLevel {
	const byScore: CEFRLevel =
		overall >= 88
			? "C1"
			: overall >= 76
				? "B2"
				: overall >= 62
					? "B1"
					: overall >= 45
						? "A2"
						: "A1";
	const byVolume: CEFRLevel =
		words >= 100
			? "C2"
			: words >= 60
				? "B2"
				: words >= 30
					? "B1"
					: words >= 12
						? "A2"
						: "A1";
	const byAccuracy: CEFRLevel =
		accuracy >= 70
			? "C2"
			: accuracy >= 50
				? "B2"
				: accuracy >= 30
					? "B1"
					: "A2";
	const lower = (a: CEFRLevel, b: CEFRLevel) =>
		LEVELS.indexOf(a) <= LEVELS.indexOf(b) ? a : b;
	return lower(byScore, lower(byVolume, byAccuracy));
}
