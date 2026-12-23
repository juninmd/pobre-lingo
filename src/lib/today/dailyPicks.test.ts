import { describe, expect, it } from "vitest";
import { pickToday, rotateForDay } from "@/lib/today/dailyPicks";

const POOL = ["a", "b", "c", "d", "e", "f", "g"] as const;

describe("rotateForDay", () => {
	it("anda um passo por dia e dá a volta no catálogo", () => {
		expect(rotateForDay(POOL, 0, 3)).toEqual(["a", "b", "c"]);
		expect(rotateForDay(POOL, 1, 3)).toEqual(["b", "c", "d"]);
		expect(rotateForDay(POOL, 6, 3)).toEqual(["g", "a", "b"]);
		expect(rotateForDay(POOL, 7, 3)).toEqual(["a", "b", "c"]);
	});

	it("não repete item quando pedem mais do que o catálogo tem", () => {
		expect(rotateForDay(["x", "y"], 5, 4)).toEqual(["y", "x"]);
	});

	it("aceita dia negativo e catálogo vazio", () => {
		expect(rotateForDay(POOL, -1, 2)).toEqual(["g", "a"]);
		expect(rotateForDay([], 3, 2)).toEqual([]);
	});
});

describe("pickToday", () => {
	it("põe a revisão primeiro e completa com a rotação", () => {
		expect(pickToday("review", POOL, 2)).toEqual(["review", "c", "d", "e"]);
	});

	it("sem revisão, mostra quatro itens da rotação", () => {
		expect(pickToday(null, POOL, 2)).toEqual(["c", "d", "e", "f"]);
	});

	it("dias seguidos mostram listas diferentes", () => {
		expect(pickToday(null, POOL, 10)).not.toEqual(pickToday(null, POOL, 11));
	});
});
