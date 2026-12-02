import { describe, expect, it } from "vitest";
import {
	estimateVocabulary,
	levelForEstimate,
	wilsonInterval,
} from "./estimate";

const answersFor = (perBand: Record<number, number>, perSample = 10) =>
	Object.entries(perBand).flatMap(([band, known]) =>
		Array.from({ length: perSample }, (_, index) => ({
			band: Number(band),
			correct: index < known,
		})),
	);

describe("estimativa de vocabulário", () => {
	it("acertar tudo nas cinco faixas dá cerca de 5.000 palavras", () => {
		const result = estimateVocabulary(
			answersFor({ 1: 10, 2: 10, 3: 10, 4: 10, 5: 10 }),
		);
		expect(result.estimate).toBe(5000);
		expect(result.level).toBe("C2");
		expect(result.perBand).toHaveLength(5);
	});

	it("errar tudo dá zero", () => {
		const result = estimateVocabulary(
			answersFor({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }),
		);
		expect(result.estimate).toBe(0);
		expect(result.low).toBe(0);
		expect(result.level).toBe("A1");
	});

	it("metade dos acertos em todas as faixas dá 2.500", () => {
		const result = estimateVocabulary(
			answersFor({ 1: 5, 2: 5, 3: 5, 4: 5, 5: 5 }),
		);
		expect(result.estimate).toBe(2500);
		expect(result.level).toBe("A2");
	});

	it("o intervalo contém a estimativa e fica dentro da amostra", () => {
		const result = estimateVocabulary(answersFor({ 1: 8, 2: 4, 3: 2, 4: 0 }));
		expect(result.low).toBeLessThanOrEqual(result.estimate);
		expect(result.high).toBeGreaterThanOrEqual(result.estimate);
		expect(result.high).toBeLessThanOrEqual(4000);
	});

	it("ignora faixas sem resposta", () => {
		const result = estimateVocabulary([{ band: 1, correct: true }]);
		expect(result.perBand).toHaveLength(1);
		expect(result.estimate).toBe(1000);
	});

	it("sem respostas devolve zero", () => {
		expect(estimateVocabulary([]).estimate).toBe(0);
	});

	it("o intervalo de Wilson fica entre 0 e 1", () => {
		for (const known of [0, 3, 7, 10]) {
			const interval = wilsonInterval(known, 10);
			expect(interval.low).toBeGreaterThanOrEqual(0);
			expect(interval.high).toBeLessThanOrEqual(1);
			expect(interval.low).toBeLessThanOrEqual(interval.high);
		}
	});

	it("todos os acertos encostam no topo do intervalo", () => {
		const interval = wilsonInterval(10, 10);
		expect(interval.high).toBe(1);
		expect(interval.low).toBeGreaterThan(0.6);
	});

	it("mapeia a estimativa para o nível pelos alvos de vocabulário", () => {
		expect(levelForEstimate(1400)).toBe("A1");
		expect(levelForEstimate(1500)).toBe("A1");
		expect(levelForEstimate(2500)).toBe("A2");
		expect(levelForEstimate(3250)).toBe("B1");
		expect(levelForEstimate(3750)).toBe("B2");
		expect(levelForEstimate(4500)).toBe("C1");
		expect(levelForEstimate(5000)).toBe("C2");
	});
});
