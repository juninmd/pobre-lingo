import { describe, expect, it } from "vitest";
import {
	challengePath,
	cleanName,
	duelOutcome,
	duelXp,
	readChallenge,
	shareMessage,
} from "./duelLink";

describe("readChallenge", () => {
	it("lê semente, nome e placar do link", () => {
		expect(readChallenge(new URLSearchParams("d=42&n=Ana&p=8"))).toEqual({
			seed: 42,
			name: "Ana",
			score: 8,
		});
		expect(readChallenge(new URLSearchParams("d=42"))).toEqual({
			seed: 42,
			name: null,
			score: null,
		});
	});

	it("recusa semente inválida e ignora placar fora de 0 a 10", () => {
		for (const q of ["", "d=0", "d=-3", "d=1.5", "d=abc", `d=${2 ** 31 + 1}`]) {
			expect(readChallenge(new URLSearchParams(q))).toBeNull();
		}
		expect(readChallenge(new URLSearchParams("d=4&p=11"))?.score).toBeNull();
		expect(readChallenge(new URLSearchParams("d=4&p=2.5"))?.score).toBeNull();
		expect(readChallenge(new URLSearchParams("d=4&p=0"))?.score).toBe(0);
	});
});

describe("cleanName", () => {
	it("tira símbolos, junta espaços e corta em 20 letras", () => {
		expect(cleanName("  <b>José</b>  ")).toBe("bJoséb");
		expect(cleanName("Ana   Maria")).toBe("Ana Maria");
		expect(cleanName("a".repeat(30))).toHaveLength(20);
		expect(cleanName("!!!")).toBeNull();
		expect(cleanName(null)).toBeNull();
	});
});

describe("link e resultado", () => {
	it("monta o caminho só com o que existe", () => {
		expect(challengePath({ seed: 7, name: null, score: null })).toBe(
			"games/duel?d=7",
		);
		expect(challengePath({ seed: 7, name: "Ana Maria", score: 9 })).toBe(
			"games/duel?d=7&n=Ana+Maria&p=9",
		);
	});

	it("compara os placares", () => {
		expect(duelOutcome(8, null)).toBe("solo");
		expect(duelOutcome(8, 8)).toBe("tie");
		expect(duelOutcome(9, 8)).toBe("win");
		expect(duelOutcome(7, 8)).toBe("lose");
	});

	it("mensagem com e sem nome", () => {
		expect(shareMessage("Ana", 8)).toMatch(/^Ana fez 8\/10/);
		expect(shareMessage(null, 3)).toMatch(/^Eu fiz 3\/10/);
	});
});

describe("duelXp", () => {
	it("2 por acerto, mais 10 por vencer ou 5 pelo empate", () => {
		expect(duelXp(7, "win")).toBe(24);
		expect(duelXp(8, "tie")).toBe(21);
		expect(duelXp(2, "lose")).toBe(4);
		expect(duelXp(10, "solo")).toBe(20);
		expect(duelXp(10, "win")).toBe(30);
		expect(duelXp(0, "lose")).toBe(0);
	});
});
