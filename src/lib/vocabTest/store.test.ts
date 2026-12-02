import { beforeEach, describe, expect, it } from "vitest";
import { estimateVocabulary } from "./estimate";
import { loadVocabEstimate, saveVocabEstimate } from "./store";

const base = () => ({
	...estimateVocabulary([
		{ band: 1, correct: true },
		{ band: 1, correct: false },
		{ band: 2, correct: true },
	]),
	date: "2026-12-02T10:00:00.000Z",
	questions: 3,
	correct: 2,
});

describe("resultado salvo do teste", () => {
	beforeEach(() => window.localStorage.clear());

	it("salva e lê o último resultado", () => {
		const saved = base();
		saveVocabEstimate(saved);
		expect(loadVocabEstimate()).toMatchObject({
			estimate: saved.estimate,
			questions: 3,
			correct: 2,
			level: saved.level,
		});
	});

	it("devolve null quando não há resultado", () => {
		expect(loadVocabEstimate()).toBeNull();
	});

	it("ignora lixo salvo por outra versão", () => {
		window.localStorage.setItem(
			"pobrelingo_vocab_estimate",
			JSON.stringify({ estimate: "muito", perBand: "x" }),
		);
		expect(loadVocabEstimate()).toBeNull();
	});
});
