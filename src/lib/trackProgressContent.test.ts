import { beforeEach, describe, expect, it } from "vitest";
import { saveArticleResult } from "@/lib/articles/progress";
import { analyzeSession } from "@/lib/coach/analyze";
import { getCoachScenario } from "@/lib/coach/scenarios";
import { saveSession } from "@/lib/coach/sessionStore";
import { discoverEnding } from "@/lib/stories/discovered";
import { isContentStepDone } from "@/lib/trackProgressContent";
import { ruleStep } from "@/lib/trackSteps";
import { articleStep, coachStep, storyStep } from "@/lib/trackStepsContent";

describe("conclusão dos passos de conteúdo", () => {
	beforeEach(() => window.localStorage.clear());

	it("artigo conta como feito depois do quiz", () => {
		const step = articleStep("how-websites-load");
		expect(isContentStepDone(step)).toBe(false);
		saveArticleResult("how-websites-load", 3, 4);
		expect(isContentStepDone(step)).toBe(true);
	});

	it("história conta como feita no primeiro final", () => {
		const step = storyStep("friday-deploy");
		expect(isContentStepDone(step)).toBe(false);
		discoverEnding("friday-deploy", "late");
		expect(isContentStepDone(step)).toBe(true);
	});

	it("aula de conversa conta como feita quando há relatório", () => {
		const step = coachStep("code-review");
		expect(isContentStepDone(step)).toBe(false);
		const scenario = getCoachScenario("code-review");
		const turns = [
			{ role: "assistant" as const, content: scenario.openingEn },
			{ role: "user" as const, content: "Good catch, I will rename it." },
		];
		saveSession({
			id: "s1",
			scenarioId: scenario.id,
			level: scenario.level,
			startedAt: "2026-12-11T10:00:00.000Z",
			endedAt: "2026-12-11T10:08:00.000Z",
			turns,
			report: analyzeSession(turns, scenario),
			savedCardIds: [],
		});
		expect(isContentStepDone(step)).toBe(true);
	});

	it("ignora os outros tipos de passo", () => {
		expect(isContentStepDone(ruleStep("modal-verbs"))).toBeNull();
	});

	it("recusa conteúdo que não existe", () => {
		expect(() => articleStep("nope")).toThrow();
		expect(() => storyStep("nope")).toThrow();
		expect(() => coachStep("nope")).toThrow();
	});
});
