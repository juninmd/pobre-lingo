import { describe, expect, it } from "vitest";
import { analyzeSession } from "./analyze";
import { getCoachScenario } from "./scenarios";

const scenario = getCoachScenario("job-interview");

const richTurns = [
	{
		role: "assistant" as const,
		content: "Could you tell me a little about yourself?",
	},
	{
		role: "user" as const,
		content:
			"I work as a product designer in São Paulo. Last weekend I went to a small café near my apartment because I wanted to try a new place. The coffee was great and the staff was friendly, although the music was a bit loud. I'd say it is worth a visit, and I would go back next month.",
	},
];

describe("analyzeSession", () => {
	it("mede a fala do aluno e ignora a do tutor", () => {
		const report = analyzeSession(richTurns, scenario);
		expect(report.userTurns).toBe(1);
		expect(report.words).toBeGreaterThan(30);
		expect(report.avgWordsPerTurn).toBe(report.words);
		expect(report.findings).toHaveLength(0);
	});

	it("não promete nível alto com poucas palavras", () => {
		const report = analyzeSession([{ role: "user", content: "yes" }], scenario);
		expect(["A1", "A2"]).toContain(report.cefr);
		expect(report.confidence).toBe("low");
	});

	it("sobe a confiança quando o aluno escreve bastante", () => {
		const long = Array.from(
			{ length: 6 },
			() =>
				"Yesterday I had a meeting with my team because we needed to review the schedule, and I suggested a different approach that saved us two days of work.",
		).map((content) => ({ role: "user" as const, content }));
		const report = analyzeSession(long, scenario);
		expect(report.confidence).toBe("high");
		expect(report.words).toBeGreaterThan(90);
	});

	it("erros derrubam a nota de precisão e entram no relatório", () => {
		const clean = analyzeSession(richTurns, scenario);
		const withErrors = analyzeSession(
			[
				{
					role: "user",
					content:
						"I have 30 years and I go to the meeting yesterday. He don't like it.",
				},
			],
			scenario,
		);
		expect(withErrors.findings.length).toBeGreaterThanOrEqual(3);
		expect(withErrors.scores.accuracy).toBeLessThan(clean.scores.accuracy);
		expect(withErrors.gapsPt[0]).toContain("→");
	});

	it("sempre entrega três próximos passos internos", () => {
		const report = analyzeSession(richTurns, scenario);
		expect(report.actions).toHaveLength(3);
		for (const action of report.actions) {
			expect(action.href.startsWith("/")).toBe(true);
			expect(action.href.startsWith("//")).toBe(false);
		}
	});

	it("marca upgrade quando a palavra simples apareceu", () => {
		const report = analyzeSession(
			[
				{
					role: "user",
					content:
						"The food was good and the place was very small, but I think it is a good option.",
				},
			],
			scenario,
		);
		expect(report.upgrades.some((upgrade) => upgrade.used)).toBe(true);
		expect(report.upgrades.length).toBeLessThanOrEqual(3);
	});

	it("conta perguntas feitas pelo aluno", () => {
		const report = analyzeSession(
			[
				{ role: "user", content: "Could you tell me more about the team?" },
				{ role: "user", content: "What is the next step?" },
			],
			scenario,
		);
		expect(report.questionsAsked).toBe(2);
		expect(report.scores.interaction).toBeGreaterThan(40);
	});

	it("guarda as notas dentro de 0 a 100", () => {
		for (const turns of [
			richTurns,
			[{ role: "user" as const, content: "ok" }],
		]) {
			const report = analyzeSession(turns, scenario);
			for (const value of Object.values(report.scores)) {
				expect(value).toBeGreaterThanOrEqual(0);
				expect(value).toBeLessThanOrEqual(100);
			}
			expect(report.overall).toBeGreaterThanOrEqual(0);
			expect(report.overall).toBeLessThanOrEqual(100);
		}
	});
});
