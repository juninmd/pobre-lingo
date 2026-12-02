import { describe, expect, it } from "vitest";
import {
	COACH_SCENARIOS,
	getCoachScenario,
	scenarioMinutes,
	scenariosForLevel,
} from "./scenarios";

describe("catálogo de aulas de conversa", () => {
	it("tem ids únicos", () => {
		const ids = COACH_SCENARIOS.map((scenario) => scenario.id);
		expect(new Set(ids).size).toBe(ids.length);
	});

	it("cobre do A1 ao C1", () => {
		const levels = new Set(COACH_SCENARIOS.map((scenario) => scenario.level));
		expect(levels).toEqual(new Set(["A1", "A2", "B1", "B2", "C1"]));
	});

	it.each(COACH_SCENARIOS)("$titlePt tem material completo", (scenario) => {
		expect(scenario.goalPt.length).toBeGreaterThan(20);
		expect(scenario.roleEn.length).toBeGreaterThan(10);
		expect(
			scenario.openingEn.endsWith("?") || scenario.openingEn.endsWith("."),
		).toBe(true);
		expect(scenario.scriptedEn.length).toBeGreaterThanOrEqual(4);
		expect(scenario.scriptedEn.every((line) => line.trim().length > 10)).toBe(
			true,
		);
		expect(scenario.phrases).toHaveLength(3);
		expect(scenario.words).toHaveLength(4);
		expect(scenario.canDoPt).toHaveLength(3);
		expect(scenarioMinutes(scenario).endsWith("min")).toBe(true);
	});

	it("não repete frases entre situações diferentes", () => {
		const openings = COACH_SCENARIOS.map((scenario) => scenario.openingEn);
		expect(new Set(openings).size).toBe(openings.length);
	});

	it("cai na primeira situação quando o id não existe", () => {
		expect(getCoachScenario("does-not-exist").id).toBe(COACH_SCENARIOS[0].id);
		expect(getCoachScenario(null).id).toBe(COACH_SCENARIOS[0].id);
	});

	it("sugere primeiro as situações do nível do aluno", () => {
		const ordered = scenariosForLevel("B1");
		expect(ordered[0].level).toBe("B1");
		expect(ordered[ordered.length - 1].level).toBe("C1");
	});
});
