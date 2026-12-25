import { act, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { updateCards } from "@/lib/srsStore";
import type { ReviewCard } from "@/lib/srsTypes";
import { AppBadgeSync, BADGE_REFRESH_MS } from "./AppBadgeSync";

const card = (id: string, dueAt: string): ReviewCard => ({
	id,
	source: "vocabulary",
	front: id,
	back: `${id}-pt`,
	repetitions: 0,
	easeFactor: 2.5,
	intervalDays: 0,
	dueAt,
	lapses: 0,
	createdAt: "2026-01-01T00:00:00.000Z",
});

const past = "2026-01-01T00:00:00.000Z";
const nav = navigator as unknown as Record<string, unknown>;
let setAppBadge: ReturnType<typeof vi.fn>;
let clearAppBadge: ReturnType<typeof vi.fn>;

describe("AppBadgeSync", () => {
	beforeEach(() => {
		localStorage.clear();
		localStorage.setItem("pobrelingo_srs_migrated_v1", "true");
		setAppBadge = vi.fn().mockResolvedValue(undefined);
		clearAppBadge = vi.fn().mockResolvedValue(undefined);
		nav.setAppBadge = setAppBadge;
		nav.clearAppBadge = clearAppBadge;
	});
	afterEach(() => {
		vi.useRealTimers();
		delete nav.setAppBadge;
		delete nav.clearAppBadge;
	});

	it("mostra as revisões vencidas e limpa quando acabam", async () => {
		updateCards(() => [card("a", past), card("b", past)]);
		render(<AppBadgeSync />);
		await waitFor(() => expect(setAppBadge).toHaveBeenCalledWith(2));

		act(() => updateCards(() => []));
		await waitFor(() => expect(clearAppBadge).toHaveBeenCalled());
	});

	it("conta um cartão que venceu enquanto o app estava aberto", async () => {
		vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "Date"] });
		vi.setSystemTime(new Date("2026-03-01T10:00:00.000Z"));
		updateCards(() => [card("later", "2026-03-01T10:05:00.000Z")]);
		render(<AppBadgeSync />);
		expect(clearAppBadge).toHaveBeenCalled();

		vi.setSystemTime(new Date("2026-03-01T10:11:00.000Z"));
		act(() => vi.advanceTimersByTime(BADGE_REFRESH_MS));
		expect(setAppBadge).toHaveBeenCalledWith(1);
	});
});
