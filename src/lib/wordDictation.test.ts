import { describe, expect, it } from "vitest";
import {
	DICTATION_ROUND_SIZE,
	dictationAccuracy,
	dictationEntries,
	EMPTY_DICTATION_BEST,
	isDictationBest,
	isDictationCorrect,
	nextDictationBest,
	normalizeDictation,
	sampleDictationRound,
} from "./wordDictation";

describe("normalizeDictation", () => {
	it("ignora caixa, espaços extras e pontuação", () => {
		expect(normalizeDictation("  Hello,   WORLD! ")).toBe("hello world");
		expect(normalizeDictation("don’t")).toBe("don't");
		expect(normalizeDictation("ice-cream")).toBe("ice-cream");
		expect(normalizeDictation("   ")).toBe("");
	});
});

describe("isDictationCorrect", () => {
	it("aceita a grafia certa com variações de formato", () => {
		expect(isDictationCorrect("  HELLO! ", "hello")).toBe(true);
		expect(isDictationCorrect("don’t", "don't")).toBe(true);
	});

	it("rejeita erro de grafia e resposta vazia", () => {
		expect(isDictationCorrect("helo", "hello")).toBe(false);
		expect(isDictationCorrect("...", "hello")).toBe(false);
		expect(isDictationCorrect("", "hello")).toBe(false);
	});
});

describe("dictationAccuracy", () => {
	it("arredonda a porcentagem e protege contra total zero", () => {
		expect(dictationAccuracy(1, 3)).toBe(33);
		expect(dictationAccuracy(2, 3)).toBe(67);
		expect(dictationAccuracy(0, 0)).toBe(0);
	});
});

describe("sampleDictationRound", () => {
	it("não muda a lista original e limita o tamanho da rodada", () => {
		const items = ["a", "b", "c", "d"];
		const round = sampleDictationRound(items, () => 0, 2);
		expect(items).toEqual(["a", "b", "c", "d"]);
		expect(round).toHaveLength(2);
		expect(round).not.toBe(items);
	});

	it("usa no máximo o tamanho padrão da rodada", () => {
		const items = Array.from(
			{ length: DICTATION_ROUND_SIZE + 5 },
			(_, index) => index,
		);
		expect(sampleDictationRound(items, () => 0)).toHaveLength(
			DICTATION_ROUND_SIZE,
		);
	});
});

describe("recorde do ditado", () => {
	it("valida o formato salvo no armazenamento", () => {
		expect(isDictationBest({ accuracy: 80, total: 5 })).toBe(true);
		expect(isDictationBest(EMPTY_DICTATION_BEST)).toBe(true);
		expect(isDictationBest({ accuracy: 120, total: 5 })).toBe(false);
		expect(isDictationBest({ accuracy: 80, total: -1 })).toBe(false);
		expect(isDictationBest({ accuracy: "80", total: 5 })).toBe(false);
		expect(isDictationBest(null)).toBe(false);
	});

	it("só troca o recorde quando a precisão melhora", () => {
		expect(nextDictationBest(EMPTY_DICTATION_BEST, 50, 4)).toEqual({
			accuracy: 50,
			total: 4,
		});
		expect(nextDictationBest({ accuracy: 50, total: 4 }, 40, 10)).toEqual({
			accuracy: 50,
			total: 4,
		});
		expect(nextDictationBest({ accuracy: 50, total: 4 }, 50, 8)).toEqual({
			accuracy: 50,
			total: 8,
		});
		expect(nextDictationBest(EMPTY_DICTATION_BEST, 100, 0)).toEqual(
			EMPTY_DICTATION_BEST,
		);
	});
});

describe("dictationEntries", () => {
	it("descarta entradas sem palavra", () => {
		const entries = dictationEntries([
			{
				id: "a",
				word: "hello",
				meaning_en: "greeting",
				translation_pt: "olá",
			},
			{
				id: "b",
				word: "   ",
				meaning_en: "empty",
				translation_pt: "vazio",
			},
		]);
		expect(entries.map((entry) => entry.id)).toEqual(["a"]);
	});
});
