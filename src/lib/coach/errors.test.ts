import { describe, expect, it } from "vitest";
import { findIssues } from "./errors";

const corrected = (text: string) => findIssues(text).corrected;

describe("findIssues: interferências do português", () => {
	it("troca idade com have por to be", () => {
		expect(corrected("I have 30 years.")).toBe("I am 30 years old.");
		expect(corrected("I am 30 years")).toBe("I am 30 years old");
	});

	it("não mexe em 'years of experience'", () => {
		const result = findIssues("I have 20 years of experience.");
		expect(result.corrected).toBe("I have 20 years of experience.");
		expect(result.findings).toHaveLength(0);
	});

	it("conserta terceira pessoa", () => {
		expect(corrected("He go to work by bus.")).toContain("He goes");
		expect(corrected("She have two dogs.")).toContain("She has");
		expect(corrected("He don't like coffee.")).toContain("He doesn't");
	});

	it("volta o verbo à base depois de didn't", () => {
		expect(corrected("I didn't went to the party.")).toContain(
			"I didn't go to the party.",
		);
	});

	it("corrige 'explain me' e 'depend of'", () => {
		expect(corrected("Can you explain me this?")).toBe(
			"Can you explain to me this?",
		);
		expect(corrected("It depends of you.")).toContain("depends on");
	});

	it("não pluraliza incontáveis", () => {
		expect(corrected("She gave me many informations.")).toBe(
			"She gave me many information.",
		);
		expect(corrected("I need three advices.")).toBe("I need three advice.");
	});

	it("troca since por for quando é duração", () => {
		expect(corrected("I have lived here since 3 years.")).toContain(
			"for 3 years",
		);
	});

	it("conserta preposições de tempo", () => {
		expect(corrected("I study at the morning.")).toContain("in the morning");
		expect(corrected("I work in the night.")).toContain("at night");
	});

	it("pega mais de um erro na mesma frase", () => {
		const { corrected: text, findings } = findIssues(
			"He go to the gym every days and I have 25 years.",
		);
		expect(findings.length).toBeGreaterThanOrEqual(3);
		expect(text).toContain("goes");
		expect(text).toContain("every day");
		expect(text).toContain("I am 25 years old");
	});

	it("não repete a mesma correção em frases iguais", () => {
		const { findings } = findIssues("I am agree. I am agree.");
		expect(findings).toHaveLength(1);
	});

	it("mantém a frase sem erro intacta", () => {
		const text = "I went to the beach last weekend. It was lovely!";
		expect(findIssues(text).corrected).toBe(text);
		expect(findIssues(text).findings).toHaveLength(0);
	});

	it("corrige escolhas de palavra", () => {
		expect(corrected("I avoid to go there.")).toContain("avoid going");
		expect(corrected("I lost the bus this morning.")).toContain(
			"missed the bus",
		);
		expect(corrected("How much it costs?")).toBe("How much does it cost?");
		expect(corrected("I am with hunger.")).toBe("I am hungry.");
	});
});
