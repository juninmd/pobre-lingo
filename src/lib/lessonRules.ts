import { curriculumData } from "@/lib/curriculumData";
import {
	findRuleCategory,
	type GrammarRule,
	getRuleById,
} from "@/lib/grammarRules";

export interface RuleStep {
	categoryId: string;
	rule: GrammarRule;
}

/**
 * As regras que uma lição da trilha pede, na ordem dela. Vazio quando a lição não
 * lista regras ou quando `ruleId` não é dela (a pessoa saiu para outra regra).
 */
export function lessonRuleSteps(
	moduleId: string | null,
	lessonId: string | null,
	ruleId: string,
): RuleStep[] {
	const lesson = curriculumData.modules
		.find((m) => m.id === moduleId)
		?.lessons.find((l) => l.id === lessonId);
	const steps = (lesson?.grammarRuleIds ?? []).flatMap((id) => {
		const rule = getRuleById(id);
		const categoryId = findRuleCategory(id);
		return rule && categoryId ? [{ categoryId, rule }] : [];
	});
	return steps.some((step) => step.rule.id === ruleId) ? steps : [];
}
