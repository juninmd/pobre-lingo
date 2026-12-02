import { findIssues } from "./errors";
import { buildActions, buildGaps, buildStrengths } from "./feedback";
import { collectMetrics } from "./metrics";
import { scoreSession } from "./scoring";
import type { CoachReport, CoachScenario, CoachTurn } from "./types";
import { findUpgrades } from "./upgrades";

/** Relatório da aula: métricas + correções determinísticas + próximos passos. */
export function analyzeSession(
	turns: CoachTurn[],
	scenario: CoachScenario,
): CoachReport {
	const metrics = collectMetrics(turns);
	const { findings } = findIssues(metrics.userText);
	const { scores, overall, cefr, confidence } = scoreSession(
		metrics,
		findings.length,
		scenario.level,
	);
	return {
		words: metrics.words,
		userTurns: metrics.userTurns,
		questionsAsked: metrics.questionsAsked,
		avgWordsPerTurn: metrics.avgWordsPerTurn,
		uniqueRatio: Math.round(metrics.uniqueRatio * 100) / 100,
		fillers: metrics.fillers,
		findings,
		upgrades: findUpgrades(metrics.userText, cefr),
		scores,
		overall,
		cefr,
		confidence,
		strengthsPt: buildStrengths(scores, metrics),
		gapsPt: buildGaps(scores, findings, metrics),
		actions: buildActions(scores, findings, cefr),
	};
}
