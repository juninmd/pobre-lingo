import { describe, expect, it } from "vitest";
import { confidenceFor, estimateLevel } from "./scoring";

describe("estimateLevel", () => {
	it("nunca passa do teto de volume de fala", () => {
		expect(estimateLevel(95, 10)).toBe("A1");
		expect(estimateLevel(95, 20)).toBe("A2");
		expect(estimateLevel(95, 45)).toBe("B1");
		expect(estimateLevel(95, 70)).toBe("B2");
		expect(estimateLevel(95, 130)).toBe("C1");
	});

	it("não sobe sem nota", () => {
		expect(estimateLevel(30, 130)).toBe("A1");
		expect(estimateLevel(50, 130)).toBe("A2");
		expect(estimateLevel(65, 130)).toBe("B1");
		expect(estimateLevel(80, 130)).toBe("B2");
	});

	it("a precisão limita o nível, mesmo com muitas palavras", () => {
		expect(estimateLevel(80, 130, 20)).toBe("A2");
		expect(estimateLevel(80, 130, 40)).toBe("B1");
		expect(estimateLevel(80, 130, 60)).toBe("B2");
		expect(estimateLevel(90, 130, 90)).toBe("C1");
	});

	it("não chega a C2 numa única sessão", () => {
		expect(estimateLevel(99, 200)).toBe("C1");
		expect(estimateLevel(100, 200)).toBe("C1");
	});
});

describe("confidenceFor", () => {
	it("cresce com o tamanho da fala", () => {
		expect(confidenceFor(0)).toBe("low");
		expect(confidenceFor(39)).toBe("low");
		expect(confidenceFor(40)).toBe("medium");
		expect(confidenceFor(89)).toBe("medium");
		expect(confidenceFor(90)).toBe("high");
	});
});
