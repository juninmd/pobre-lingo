import { describe, expect, it } from "vitest";
import {
	advance,
	INITIAL_STATE,
	pickDailyWords,
	skip,
	speechFallbackMs,
	toggle,
} from "./handsFree";

const playing = { ...INITIAL_STATE, playing: true };

describe("handsFree", () => {
	it("lê inglês, pausa, português, pausa e vai ao próximo cartão", () => {
		const phases: string[] = [];
		let state = playing;
		for (let i = 0; i < 5; i++) {
			phases.push(`${state.index}:${state.phase}`);
			state = advance(state, 3);
		}
		expect(phases).toEqual(["0:en", "0:think", "0:pt", "0:rest", "1:en"]);
	});

	it("para no fim da lista", () => {
		const last = { ...playing, index: 2, phase: "rest" as const };
		expect(advance(last, 3)).toMatchObject({ playing: false, finished: true });
	});

	it("pula para frente e para trás começando pelo inglês", () => {
		const mid = { ...playing, index: 1, phase: "pt" as const };
		expect(skip(mid, 3, 1)).toMatchObject({ index: 2, phase: "en" });
		expect(skip(mid, 3, -1)).toMatchObject({ index: 0, phase: "en" });
		expect(skip(INITIAL_STATE, 3, -1).index).toBe(0);
	});

	it("pausa volta ao inglês e, no fim, play recomeça a lista", () => {
		const mid = { ...playing, index: 1, phase: "pt" as const };
		expect(toggle(mid)).toMatchObject({
			index: 1,
			phase: "en",
			playing: false,
		});
		const done = { ...INITIAL_STATE, index: 2, finished: true };
		expect(toggle(done)).toEqual({ ...INITIAL_STATE, playing: true });
	});

	it("tem um tempo-limite para a fala que nunca avisa o fim", () => {
		expect(speechFallbackMs("go")).toBe(1740);
		expect(speechFallbackMs("x".repeat(500))).toBe(8000);
	});

	it("escolhe uma fatia diferente por dia e dá a volta na lista", () => {
		const words = Array.from({ length: 50 }, (_, i) => i);
		expect(pickDailyWords(words, 0, 5)).toEqual([0, 1, 2, 3, 4]);
		expect(pickDailyWords(words, 1, 5)).toEqual([5, 6, 7, 8, 9]);
		expect(pickDailyWords(words, 2, 20)).toEqual([
			...Array.from({ length: 10 }, (_, i) => 40 + i),
			...Array.from({ length: 10 }, (_, i) => i),
		]);
		expect(pickDailyWords([1, 2], 7, 5)).toEqual([1, 2]);
	});
});
