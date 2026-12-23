import { describe, expect, it } from "vitest";
import { dictionaryEntries } from "@/lib/dictionaryData";
import { buildDuel, DUEL_LENGTH, newDuelSeed, seededRandom } from "./duelQuiz";

describe("buildDuel", () => {
	it("a mesma semente dá as mesmas perguntas e alternativas, mesmo com o dicionário fora de ordem", () => {
		const a = buildDuel(42, dictionaryEntries);
		const b = buildDuel(42, [...dictionaryEntries].reverse());
		expect(a).toEqual(b);
		expect(buildDuel(43, dictionaryEntries)).not.toEqual(a);
	});

	it("traz 10 palavras distintas, quatro alternativas distintas e uma certa", () => {
		for (const seed of [1, 7, 99, 123456, 2 ** 31]) {
			const duel = buildDuel(seed, dictionaryEntries);
			expect(duel).toHaveLength(DUEL_LENGTH);
			expect(new Set(duel.map((q) => q.id)).size).toBe(DUEL_LENGTH);
			for (const q of duel) {
				expect(q.options).toHaveLength(4);
				expect(new Set(q.options).size).toBe(4);
				expect(q.options.filter((o) => o === q.answer)).toHaveLength(1);
			}
		}
	});

	it("ignora traduções repetidas para nenhuma pergunta ter duas certas", () => {
		const entries = [
			{ id: "a", word: "car", meaning_en: "", translation_pt: "carro" },
			{ id: "b", word: "auto", meaning_en: "", translation_pt: "Carro" },
			{ id: "c", word: "dog", meaning_en: "", translation_pt: "cachorro" },
			{ id: "d", word: "cat", meaning_en: "", translation_pt: "gato" },
			{ id: "e", word: "sun", meaning_en: "", translation_pt: "sol" },
			{ id: "f", word: "x", meaning_en: "", translation_pt: " " },
		];
		const duel = buildDuel(5, entries, 4);
		expect(duel.map((q) => q.id).sort()).toEqual(["a", "c", "d", "e"]);
	});
});

describe("sementes", () => {
	it("gerador determinístico em [0, 1)", () => {
		const r1 = seededRandom(9);
		const r2 = seededRandom(9);
		const values = Array.from({ length: 50 }, () => r1());
		expect(values).toEqual(Array.from({ length: 50 }, () => r2()));
		expect(values.every((v) => v >= 0 && v < 1)).toBe(true);
	});

	it("semente nova fica entre 1 e 2^31", () => {
		expect(newDuelSeed(() => 0)).toBe(1);
		expect(newDuelSeed(() => 0.999999999)).toBeLessThanOrEqual(2 ** 31);
	});
});
