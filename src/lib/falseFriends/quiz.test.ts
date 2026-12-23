import { describe, expect, it } from "vitest";
import { falseFriendItems } from "./items";
import { buildRound, ROUND_SIZE, roundVerdict, xpForRound } from "./quiz";

/** Gerador previsível para os testes (LCG simples). */
function seeded(seed: number) {
	let state = seed;
	return () => {
		state = (state * 1664525 + 1013904223) % 2 ** 32;
		return state / 2 ** 32;
	};
}

describe("falseFriendItems", () => {
	it("tem ids únicos e a armadilha sempre diferente da certa", () => {
		const ids = falseFriendItems.map((i) => i.id);
		expect(new Set(ids).size).toBe(ids.length);
		for (const item of falseFriendItems) {
			expect(item.trap).not.toBe(item.right);
			expect(item.tip.length).toBeGreaterThan(10);
		}
	});

	it("tem itens suficientes para uma rodada inteira", () => {
		expect(falseFriendItems.length).toBeGreaterThanOrEqual(ROUND_SIZE * 2);
	});
});

describe("buildRound", () => {
	it("sorteia uma rodada sem repetir item", () => {
		const round = buildRound(falseFriendItems, ROUND_SIZE, seeded(7));
		expect(round).toHaveLength(ROUND_SIZE);
		const ids = round.map((q) => q.item.id);
		expect(new Set(ids).size).toBe(ROUND_SIZE);
	});

	it("cada pergunta tem a certa e a armadilha", () => {
		for (const q of buildRound(falseFriendItems, 16, seeded(3))) {
			expect([...q.options].sort()).toEqual([q.item.right, q.item.trap].sort());
		}
	});

	it("a resposta certa não fica sempre no mesmo lugar", () => {
		const round = buildRound(falseFriendItems, 16, seeded(11));
		const first = round.filter((q) => q.options[0] === q.item.right).length;
		expect(first).toBeGreaterThan(0);
		expect(first).toBeLessThan(16);
	});

	it("não quebra com menos itens que o tamanho pedido", () => {
		expect(buildRound(falseFriendItems.slice(0, 3), 8)).toHaveLength(3);
	});
});

describe("xpForRound e roundVerdict", () => {
	it("dá XP por acerto", () => {
		expect(xpForRound(0)).toBe(0);
		expect(xpForRound(6)).toBe(30);
	});

	it("muda a mensagem com o aproveitamento", () => {
		expect(roundVerdict(8, 8)).toMatch(/Perfeito/);
		expect(roundVerdict(6, 8)).toMatch(/Muito bem/);
		expect(roundVerdict(4, 8)).toMatch(/Bom começo/);
		expect(roundVerdict(1, 8)).toMatch(/enganam/);
	});
});
