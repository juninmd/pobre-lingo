import { describe, expect, it } from "vitest";
import { BAND_SIZE, BANDS, buildPools, buildQuestions } from "./sampler";

describe("amostra do teste de vocabulário", () => {
	it("monta pools por faixa sem palavras funcionais nem repetição", () => {
		const pools = buildPools();
		for (const band of BANDS) {
			expect(pools[band].length).toBeGreaterThanOrEqual(10);
			const words = pools[band].map((word) => word.word.toLowerCase());
			expect(new Set(words).size).toBe(words.length);
			expect(pools[band].every((word) => word.pos !== "function")).toBe(true);
		}
	});

	it("sorteia 10 palavras por faixa, sem repetir", () => {
		const questions = buildQuestions(2026);
		expect(questions).toHaveLength(BANDS.length * 10);
		const ids = questions.map((question) => question.word.id);
		expect(new Set(ids).size).toBe(ids.length);
		for (const band of BANDS) {
			expect(questions.filter((q) => q.word.band === band)).toHaveLength(10);
		}
	});

	it("cada pergunta tem 4 opções únicas e a resposta certa", () => {
		for (const question of buildQuestions(7)) {
			expect(question.options).toHaveLength(4);
			expect(new Set(question.options).size).toBe(4);
			expect(question.options).toContain(question.word.translation);
		}
	});

	it("vai do 1k ao 5k, sem embaralhar a dificuldade", () => {
		const bands = buildQuestions(2026).map((question) => question.word.band);
		expect(bands).toEqual([...bands].sort((a, b) => a - b));
		expect(bands[0]).toBe(1);
		expect(bands.at(-1)).toBe(5);
	});

	it("é determinístico pela semente", () => {
		const first = buildQuestions(99).map((question) => question.word.id);
		const second = buildQuestions(99).map((question) => question.word.id);
		expect(second).toEqual(first);
	});

	it("muda a amostra com outra semente", () => {
		const first = buildQuestions(1).map((question) => question.word.id);
		const second = buildQuestions(2).map((question) => question.word.id);
		expect(second).not.toEqual(first);
	});

	it("cada faixa vale mil palavras", () => {
		expect(BAND_SIZE).toBe(1000);
	});
});
