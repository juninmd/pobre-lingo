import { describe, expect, it } from "vitest";
import { curriculumData } from "./curriculumData";
import { lessonRuleSteps } from "./lessonRules";

const ids = (moduleId: string, lessonId: string, ruleId: string) =>
	lessonRuleSteps(moduleId, lessonId, ruleId).map((s) => s.rule.id);

describe("lessonRuleSteps", () => {
	it("traz só as regras da lição, na ordem dela e com a categoria de cada uma", () => {
		const steps = lessonRuleSteps(
			"verb-tenses",
			"present-tenses-lesson",
			"present-simple",
		);
		expect(steps.map((s) => `${s.categoryId}/${s.rule.id}`)).toEqual([
			"tempos-verbais/present-tenses",
			"verbos/present-simple",
			"verbos/present-continuous",
		]);
	});

	it("fica vazio fora da lição: regra de outro assunto, lição ou módulo desconhecido", () => {
		expect(ids("foundations", "present-simple-intro", "past-simple")).toEqual(
			[],
		);
		expect(ids("foundations", "nao-existe", "present-simple")).toEqual([]);
		expect(lessonRuleSteps(null, null, "present-simple")).toEqual([]);
	});

	const grammar = curriculumData.modules.flatMap((m) =>
		m.lessons
			.filter((l) => l.type === "grammar")
			.map((l) => [m.id, l.id, l.grammarRuleIds ?? []] as const),
	);
	it.each(grammar)("%s/%s tem todas as regras no app", (m, l, ruleIds) => {
		expect(ruleIds.length).toBeGreaterThan(0);
		expect(ids(m, l, ruleIds[0])).toEqual(ruleIds);
	});
});
