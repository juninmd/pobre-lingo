import type { CEFRLevel } from "@/lib/cefr";
import { advancedScenarios } from "./scenariosAdvanced";
import { basicsScenarios } from "./scenariosBasics";
import { devOpsScenarios } from "./scenariosDevOps";
import { devWorkScenarios } from "./scenariosDevWork";
import { intermediateScenarios } from "./scenariosIntermediate";
import type { CoachScenario } from "./types";

export const COACH_SCENARIOS: CoachScenario[] = [
	...basicsScenarios,
	...intermediateScenarios,
	...advancedScenarios,
	...devWorkScenarios,
	...devOpsScenarios,
];

export function getCoachScenario(id: string | null | undefined): CoachScenario {
	return (
		COACH_SCENARIOS.find((scenario) => scenario.id === id) ?? COACH_SCENARIOS[0]
	);
}

/** Sugere uma situação para o nível do aluno: a mais próxima, sem repetir. */
export function scenariosForLevel(level: CEFRLevel): CoachScenario[] {
	const order: CEFRLevel[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
	const distance = (scenario: CoachScenario) =>
		Math.abs(order.indexOf(scenario.level) - order.indexOf(level));
	return [...COACH_SCENARIOS].sort((a, b) => distance(a) - distance(b));
}

export function scenarioMinutes(scenario: CoachScenario): string {
	return {
		A1: "5 min",
		A2: "6 min",
		B1: "8 min",
		B2: "10 min",
		C1: "12 min",
		C2: "12 min",
	}[scenario.level];
}
