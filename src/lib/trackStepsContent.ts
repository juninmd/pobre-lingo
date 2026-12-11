import { getArticle } from "@/lib/articles";
import { COACH_SCENARIOS, scenarioMinutes } from "@/lib/coach/scenarios";
import { getStory } from "@/lib/stories";
import type { TrackStep } from "@/lib/trackSteps";

/** Passo que abre uma aula de conversa (`/coach`), com relatório no fim. */
export function coachStep(scenarioId: string): TrackStep {
	const scenario = COACH_SCENARIOS.find((item) => item.id === scenarioId);
	if (!scenario) {
		throw new Error(`Aula de conversa não encontrada: ${scenarioId}`);
	}
	return {
		id: `coach-${scenarioId}`,
		kind: "coach",
		title: `Aula de conversa: ${scenario.titlePt}`,
		href: `/coach?cenario=${scenarioId}`,
		minutes: Number.parseInt(scenarioMinutes(scenario), 10),
		coachScenarioId: scenarioId,
	};
}

/** Passo que abre uma história interativa; conta como feito no primeiro final. */
export function storyStep(storyId: string, minutes = 8): TrackStep {
	const story = getStory(storyId);
	if (!story) {
		throw new Error(`História não encontrada: ${storyId}`);
	}
	return {
		id: `story-${storyId}`,
		kind: "story",
		title: `História: ${story.titlePt}`,
		href: `/stories/${storyId}`,
		minutes,
		storyId,
	};
}

/** Passo que abre um artigo; conta como feito depois do quiz. */
export function articleStep(articleId: string): TrackStep {
	const article = getArticle(articleId);
	if (!article) {
		throw new Error(`Artigo não encontrado: ${articleId}`);
	}
	return {
		id: `article-${articleId}`,
		kind: "article",
		title: `Artigo: ${article.titlePt}`,
		href: `/articles/${articleId}`,
		minutes: article.minutes,
		articleId,
	};
}
