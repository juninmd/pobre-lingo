import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useStudiedRules } from "@/hooks/useStudiedRules";
import { useVocabularyNotebook } from "@/hooks/useVocabularyNotebook";
import { useWordWheel } from "@/hooks/useWordWheel";
import { emptySave, STORAGE_KEY } from "@/lib/wordWheel/logic";
import { WORD_WHEEL_PUZZLES } from "@/lib/wordWheel/puzzles";

const read = (key: string) => JSON.parse(localStorage.getItem(key) ?? "null");

/** O que o navegador faz aqui quando outra aba grava. */
function otherTabWrites(key: string, value: unknown) {
	act(() => {
		localStorage.setItem(key, JSON.stringify(value));
		window.dispatchEvent(new StorageEvent("storage", { key }));
	});
}

describe("duas abas abertas", () => {
	beforeEach(() => localStorage.clear());

	it("caderninho: a palavra salva na outra aba continua lá", () => {
		const { result } = renderHook(() => useVocabularyNotebook());
		otherTabWrites("pobrelingo_vocabulary_notebook", ["apple"]);
		expect(result.current.isWordSaved("apple")).toBe(true);
		act(() => result.current.saveWord("bread"));
		expect(read("pobrelingo_vocabulary_notebook")).toEqual(["apple", "bread"]);
	});

	it("vê o que a outra aba gravou enquanto esta abria", () => {
		const { result } = renderHook(() => {
			const rules = useStudiedRules();
			// Entre o primeiro render e o registro do evento, a outra aba grava.
			if (!localStorage.getItem("pobrelingo_studied_rules")) {
				localStorage.setItem("pobrelingo_studied_rules", '["r1"]');
			}
			return rules;
		});
		expect(result.current.studiedRuleIds).toEqual(["r1"]);
	});

	it("regras estudadas: a marcada na outra aba continua lá", () => {
		const { result } = renderHook(() => useStudiedRules());
		otherTabWrites("pobrelingo_studied_rules", ["r1"]);
		act(() => result.current.toggleStudied("r2"));
		expect(read("pobrelingo_studied_rules")).toEqual(["r1", "r2"]);
	});

	it("roda de palavras: soma os palpites e segue o nível da outra aba", () => {
		const [first, second] = Object.keys(WORD_WHEEL_PUZZLES[0].words);
		const { result } = renderHook(() => useWordWheel(new Set()));
		otherTabWrites(STORAGE_KEY, { ...emptySave(), found: [first] });
		act(() => {
			result.current.submit(second);
		});
		expect(read(STORAGE_KEY).found).toEqual([first, second]);

		otherTabWrites(STORAGE_KEY, emptySave(1));
		expect(result.current.puzzle).toBe(WORD_WHEEL_PUZZLES[1]);
		expect([...result.current.order].sort((a, b) => a - b)).toEqual(
			[...WORD_WHEEL_PUZZLES[1].letters].map((_, i) => i),
		);
		expect(result.current.feedback).toBeNull();
	});
});
