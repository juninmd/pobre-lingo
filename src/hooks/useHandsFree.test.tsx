import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PAUSE_MS } from "@/lib/handsFree";
import { useHandsFree, type Voice } from "./useHandsFree";

const WORDS = [
	{ id: "1", word: "ready", translation: "pronto" },
	{ id: "2", word: "borrow", translation: "pegar emprestado" },
];

let spoken: string[];
let finish: (() => void) | undefined;
const voice: Voice = {
	speak: (text, lang, _rate, _pitch, handlers) => {
		spoken.push(`${lang}:${text}`);
		finish = handlers?.onEnd;
	},
	cancel: vi.fn(),
};

describe("useHandsFree", () => {
	beforeEach(() => {
		vi.useFakeTimers();
		spoken = [];
		finish = undefined;
	});
	afterEach(() => vi.useRealTimers());

	it("lê inglês, espera, lê português e passa ao próximo", () => {
		const { result } = renderHook(() => useHandsFree(WORDS, voice));
		act(() => result.current.togglePlay());
		expect(spoken).toEqual(["en-US:ready"]);

		act(() => finish?.());
		act(() => vi.advanceTimersByTime(PAUSE_MS.think));
		expect(spoken).toEqual(["en-US:ready", "pt-BR:pronto"]);

		act(() => finish?.());
		act(() => vi.advanceTimersByTime(PAUSE_MS.rest));
		expect(result.current.current?.word).toBe("borrow");
		expect(spoken.at(-1)).toBe("en-US:borrow");
	});

	it("segue pelo tempo-limite quando a voz não avisa o fim", () => {
		const { result } = renderHook(() => useHandsFree(WORDS, voice));
		act(() => result.current.togglePlay());
		for (let i = 0; i < 3; i++) act(() => vi.advanceTimersByTime(3000));
		expect(spoken).toEqual(["en-US:ready", "pt-BR:pronto"]);
	});

	it("pausar não deixa a fala cancelada avançar a lista", () => {
		const { result } = renderHook(() => useHandsFree(WORDS, voice));
		act(() => result.current.togglePlay());
		const stale = finish;
		act(() => result.current.togglePlay());
		act(() => stale?.());
		act(() => vi.advanceTimersByTime(20_000));
		expect(result.current).toMatchObject({ playing: false, phase: "en" });
		expect(spoken).toEqual(["en-US:ready"]);
	});

	it("próxima pula o cartão e termina no último", () => {
		const { result } = renderHook(() => useHandsFree(WORDS, voice));
		act(() => result.current.next());
		expect(result.current.current?.word).toBe("borrow");
		act(() => result.current.next());
		expect(result.current.finished).toBe(true);
		act(() => result.current.togglePlay());
		expect(result.current).toMatchObject({ index: 0, playing: true });
	});
});
