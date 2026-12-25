import { describe, expect, it } from "vitest";
import {
	describeAbLoop,
	EMPTY_AB_LOOP,
	formatLoopTime,
	isAbLoopActive,
	loopJumpTarget,
	markLoopEnd,
	markLoopStart,
} from "@/lib/abLoop";

describe("loop A–B", () => {
	it("marca A, exige o trecho mínimo para B e ativa o loop", () => {
		const onlyA = markLoopStart(EMPTY_AB_LOOP, 1);
		expect(onlyA).toEqual({ a: 1, b: null });
		expect(isAbLoopActive(onlyA)).toBe(false);

		expect(markLoopEnd(onlyA, 1.3)).toBe(onlyA);
		const closed = markLoopEnd(onlyA, 3.2);
		expect(closed).toEqual({ a: 1, b: 3.2 });
		expect(isAbLoopActive(closed)).toBe(true);
	});

	it("aceita exatamente o trecho mínimo e ignora tempos inválidos", () => {
		const closed = markLoopEnd(markLoopStart(EMPTY_AB_LOOP, 2), 2.5);
		expect(isAbLoopActive(closed)).toBe(true);
		expect(markLoopStart(closed, -1)).toBe(closed);
		expect(markLoopStart(closed, Number.NaN)).toBe(closed);
		expect(markLoopEnd(closed, Number.POSITIVE_INFINITY)).toBe(closed);
		expect(markLoopEnd(EMPTY_AB_LOOP, 4)).toEqual(EMPTY_AB_LOOP);
	});

	it("ajusta A mantendo B se ainda sobrar trecho, senão limpa B", () => {
		const closed = { a: 1, b: 4 };
		expect(markLoopStart(closed, 2)).toEqual({ a: 2, b: 4 });
		expect(markLoopStart(closed, 3.8)).toEqual({ a: 3.8, b: null });
		expect(markLoopStart(closed, 5)).toEqual({ a: 5, b: null });
	});

	it("volta para A somente ao alcançar B com loop ativo", () => {
		expect(loopJumpTarget(EMPTY_AB_LOOP, 10)).toBeNull();
		expect(loopJumpTarget({ a: 1, b: 4 }, 3.9)).toBeNull();
		expect(loopJumpTarget({ a: 1, b: 4 }, 4)).toBe(1);
		expect(loopJumpTarget({ a: 1, b: 4 }, 9)).toBe(1);
		expect(loopJumpTarget({ a: 1, b: 1.2 }, 5)).toBeNull();
	});

	it("formata tempos arredondando para décimos sem 0:60.0", () => {
		expect(formatLoopTime(0)).toBe("0:00.0");
		expect(formatLoopTime(12.34)).toBe("0:12.3");
		expect(formatLoopTime(59.96)).toBe("1:00.0");
		expect(formatLoopTime(65)).toBe("1:05.0");
		expect(formatLoopTime(-3)).toBe("0:00.0");
		expect(formatLoopTime(Number.NaN)).toBe("0:00.0");
	});

	it("descreve os três estados do loop", () => {
		expect(describeAbLoop(EMPTY_AB_LOOP)).toBe(
			"Marque A e B para repetir só um trecho.",
		);
		expect(describeAbLoop({ a: 1, b: null })).toContain("A em 0:01.0");
		expect(describeAbLoop({ a: 1, b: 2.5 })).toBe("Repetindo 0:01.0 → 0:02.5");
	});
});
