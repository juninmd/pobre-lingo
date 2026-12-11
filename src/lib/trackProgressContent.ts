import { getArticleResult } from "@/lib/articles/progress";
import { loadSessions } from "@/lib/coach/sessionStore";
import { discoveredFor } from "@/lib/stories/discovered";
import type { TrackStep } from "@/lib/trackSteps";

/**
 * Conclusão dos passos de conteúdo, lida do progresso que cada tela já grava.
 * Devolve `null` para os outros tipos de passo.
 */
export function isContentStepDone(step: TrackStep): boolean | null {
	if (step.kind === "article" && step.articleId) {
		return getArticleResult(step.articleId) !== null;
	}
	if (step.kind === "story" && step.storyId) {
		return discoveredFor(step.storyId).length > 0;
	}
	if (step.kind === "coach" && step.coachScenarioId) {
		const id = step.coachScenarioId;
		return loadSessions().some((session) => session.scenarioId === id);
	}
	return null;
}
