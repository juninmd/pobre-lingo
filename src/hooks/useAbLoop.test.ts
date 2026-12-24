import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useAbLoop } from "@/hooks/useAbLoop";
import { EMPTY_AB_LOOP } from "@/lib/abLoop";

type FakeMedia = { currentTime: number; paused: boolean };

function fakeMedia(overrides: Partial<FakeMedia> = {}): FakeMedia {
	return { currentTime: 0, paused: false, ...overrides };
}

const asMedia = (media: FakeMedia) => media as unknown as HTMLMediaElement;

describe("useAbLoop", () => {
	it("marca A e B no tempo atual e limpa", () => {
		const media = fakeMedia({ currentTime: 2 });
		const ref = { current: asMedia(media) };
		const { result } = renderHook(() => useAbLoop(ref));

		act(() => result.current.markStart());
		expect(result.current.loop).toEqual({ a: 2, b: null });

		media.currentTime = 4.2;
		act(() => result.current.markEnd());
		expect(result.current.loop).toEqual({ a: 2, b: 4.2 });

		act(() => result.current.clear());
		expect(result.current.loop).toEqual(EMPTY_AB_LOOP);
	});

	it("volta para A ao passar de B só enquanto a mídia toca", () => {
		const media = fakeMedia({ currentTime: 1 });
		const ref = { current: asMedia(media) };
		const { result } = renderHook(() => useAbLoop(ref));

		act(() => result.current.markStart());
		media.currentTime = 3;
		act(() => result.current.markEnd());

		media.currentTime = 3.4;
		act(() => result.current.applyLoop(asMedia(media)));
		expect(media.currentTime).toBe(1);

		media.paused = true;
		media.currentTime = 5;
		act(() => result.current.applyLoop(asMedia(media)));
		expect(media.currentTime).toBe(5);
	});

	it("não quebra sem elemento de mídia montado", () => {
		const ref = { current: null };
		const { result } = renderHook(() => useAbLoop(ref));
		act(() => result.current.markStart());
		expect(result.current.loop).toEqual(EMPTY_AB_LOOP);
	});
});
