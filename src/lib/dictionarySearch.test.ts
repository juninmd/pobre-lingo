import { describe, expect, it } from "vitest";
import { dictionaryEntries } from "@/lib/dictionaryData";
import {
	editDistance,
	normalizeDictionaryQuery,
	suggestDictionaryWords,
} from "@/lib/dictionarySearch";

describe("busca tolerante do dicionário", () => {
	it("normaliza caixa, acentos e espaços extras", () => {
		expect(normalizeDictionaryQuery("  Olá,   MUNDO ")).toBe("ola, mundo");
	});

	it("mede edição simples e troca de letras vizinhas", () => {
		expect(editDistance("ephemral", "ephemeral")).toBe(1);
		expect(editDistance("ephemreal", "ephemeral")).toBe(1);
		expect(editDistance("ephemeral", "ephemeral")).toBe(0);
		expect(editDistance("cat", "elephant")).toBeGreaterThan(2);
	});

	it("sugere a palavra certa para erro de digitação", () => {
		expect(suggestDictionaryWords("ephemral", dictionaryEntries)[0]).toBe(
			"ephemeral",
		);
		expect(suggestDictionaryWords("ephemreal", dictionaryEntries)).toContain(
			"ephemeral",
		);
	});

	it("não sugere a própria palavra exata nem termos muito curtos", () => {
		expect(
			suggestDictionaryWords("ephemeral", dictionaryEntries),
		).not.toContain("ephemeral");
		expect(suggestDictionaryWords("ep", dictionaryEntries)).toEqual([]);
	});

	it("ignora buscas sem palavra próxima", () => {
		expect(suggestDictionaryWords("zzzzzzzz", dictionaryEntries)).toEqual([]);
	});

	it("ordena por distância, desempata por alfabeto e respeita o limite", () => {
		const entries = [
			{ word: "rat" },
			{ word: "cat" },
			{ word: "bat" },
			{ word: "hat" },
		];
		expect(suggestDictionaryWords("hat", entries, 2)).toEqual(["bat", "cat"]);
	});
});
